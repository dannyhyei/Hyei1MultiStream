import { getPlatformById } from './platforms';
import type {
  DestinationProfile,
  EncoderConfig,
  PipelineBranch,
  PipelinePlan,
  PlatformId,
  ResolutionOption,
} from './types';

export interface DestinationValidationInput {
  platformId: PlatformId;
  label: string;
  ingestUrl: string;
  streamKey: string;
  targetBitrateKbps: number | null;
}

export interface ValidationResult {
  valid: boolean;
  errors: {
    label?: string;
    ingestUrl?: string;
    streamKey?: string;
    targetBitrateKbps?: string;
  };
}

export function maskStreamKey(rawKey: string): string {
  const trimmed = rawKey.trim();
  if (!trimmed) return '';
  if (trimmed.length <= 4) {
    return '••••';
  }
  return `••••••••${trimmed.slice(-4)}`;
}

export function validateDestinationInput(input: DestinationValidationInput): ValidationResult {
  const errors: ValidationResult['errors'] = {};
  const label = input.label.trim();
  const url = input.ingestUrl.trim();
  const key = input.streamKey.trim();

  if (label.length < 2) {
    errors.label = 'Destination name must be at least 2 characters.';
  }

  if (!/^rtmps?:\/\/[^\s/$.?#].[^\s]*$/i.test(url)) {
    errors.ingestUrl = 'Ingest URL must start with rtmp:// or rtmps:// and include a valid host.';
  }

  if (key.length < 4) {
    errors.streamKey = 'Stream key must be at least 4 characters (stored in local credential vault).';
  }

  if (input.targetBitrateKbps !== null) {
    if (!Number.isFinite(input.targetBitrateKbps) || input.targetBitrateKbps < 500 || input.targetBitrateKbps > 25000) {
      errors.targetBitrateKbps = 'Destination bitrate override must be between 500 and 25,000 kbps.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function planEncoderPipelines(
  encoder: EncoderConfig,
  destinations: DestinationProfile[]
): PipelinePlan {
  const enabledDestinations = destinations.filter((d) => d.enabled);
  const warnings: string[] = [];

  if (enabledDestinations.length === 0) {
    return {
      branches: [],
      totalUploadKbps: 0,
      reusedCount: 0,
      transcodeCount: 0,
      warnings: ['Enable at least one destination to build the Rust/FFmpeg output graph.'],
    };
  }

  const branchMap = new Map<string, PipelineBranch>();

  for (const dest of enabledDestinations) {
    const platform = getPlatformById(dest.platformId);
    const effectiveResolution: ResolutionOption = dest.verticalCrop ? '1080x1920' : encoder.resolution;
    const desiredBitrate = dest.targetBitrateKbps ?? encoder.videoBitrateKbps;
    const clampedBitrate = Math.min(desiredBitrate, platform.maxRecommendedBitrateKbps);

    const matchesPrimary =
      effectiveResolution === encoder.resolution &&
      clampedBitrate === encoder.videoBitrateKbps;

    const branchKey = matchesPrimary
      ? `primary-${encoder.resolution}-${encoder.videoBitrateKbps}`
      : `transcode-${effectiveResolution}-${clampedBitrate}`;

    const existing = branchMap.get(branchKey);
    if (existing) {
      existing.destinationIds.push(dest.id);
      existing.destinationLabels.push(dest.label);
    } else {
      branchMap.set(branchKey, {
        branchId: branchKey,
        mode: matchesPrimary ? 'shared-tee' : 'separate-transcode',
        videoBitrateKbps: clampedBitrate,
        resolution: effectiveResolution,
        destinationIds: [dest.id],
        destinationLabels: [dest.label],
      });
    }

    if (desiredBitrate > platform.maxRecommendedBitrateKbps) {
      warnings.push(
        `${dest.label} capped from ${desiredBitrate} kbps to ${platform.maxRecommendedBitrateKbps} kbps per ${platform.name} ingest guidelines.`
      );
    }
  }

  const branches = Array.from(branchMap.values());
  let totalUploadKbps = 0;
  let reusedCount = 0;
  let transcodeCount = 0;

  for (const branch of branches) {
    const perOutputKbps = branch.videoBitrateKbps + encoder.audioBitrateKbps;
    totalUploadKbps += perOutputKbps * branch.destinationIds.length;
    if (branch.mode === 'shared-tee') {
      reusedCount += branch.destinationIds.length;
    } else {
      transcodeCount += branch.destinationIds.length;
    }
  }

  if (totalUploadKbps > 25000) {
    warnings.push(
      `Combined upstream demand is ${(totalUploadKbps / 1000).toFixed(1)} Mbps across ${enabledDestinations.length} targets. Verify local ISP upload headroom.`
    );
  }

  const separateBranches = branches.filter((b) => b.mode === 'separate-transcode').length;
  if (separateBranches >= 2) {
    warnings.push(
      `${separateBranches} separate transcode branches active alongside primary encode; hardware encoding recommended.`
    );
  }

  return {
    branches,
    totalUploadKbps,
    reusedCount,
    transcodeCount,
    warnings,
  };
}

export interface StreamHealthSummary {
  overall: 'Nominal' | 'Degraded' | 'Offline' | 'Connecting';
  liveCount: number;
  reconnectingCount: number;
  errorCount: number;
  totalDroppedFrames: number;
  aggregateUploadMbps: number;
}

export function calculateStreamHealth(
  destinations: DestinationProfile[],
  encoder: EncoderConfig
): StreamHealthSummary {
  const live = destinations.filter((d) => d.status === 'live');
  const connecting = destinations.filter((d) => d.status === 'connecting');
  const reconnecting = destinations.filter((d) => d.status === 'reconnecting');
  const errored = destinations.filter((d) => d.status === 'error');

  let totalKbps = 0;
  for (const d of live) {
    const platform = getPlatformById(d.platformId);
    const vKbps = Math.min(d.targetBitrateKbps ?? encoder.videoBitrateKbps, platform.maxRecommendedBitrateKbps);
    totalKbps += vKbps + encoder.audioBitrateKbps;
  }

  const totalDroppedFrames = destinations.reduce((sum, d) => sum + d.droppedFrames, 0);

  let overall: StreamHealthSummary['overall'] = 'Offline';
  if (errored.length > 0 || reconnecting.length > 0) {
    overall = live.length > 0 ? 'Degraded' : 'Degraded';
  } else if (live.length > 0) {
    overall = 'Nominal';
  } else if (connecting.length > 0) {
    overall = 'Connecting';
  }

  return {
    overall,
    liveCount: live.length,
    reconnectingCount: reconnecting.length,
    errorCount: errored.length,
    totalDroppedFrames,
    aggregateUploadMbps: Number((totalKbps / 1000).toFixed(2)),
  };
}

export function stopSingleDestination(
  destinations: DestinationProfile[],
  targetId: string
): DestinationProfile[] {
  return destinations.map((d) =>
    d.id === targetId
      ? { ...d, status: 'offline', uptimeSeconds: 0, lastError: null }
      : d
  );
}

export function simulateDestinationFault(
  destinations: DestinationProfile[],
  targetId: string,
  reason = 'TCP reset from remote ingest edge — isolated reconnect queued'
): DestinationProfile[] {
  return destinations.map((d) =>
    d.id === targetId && (d.status === 'live' || d.status === 'connecting')
      ? {
          ...d,
          status: 'reconnecting',
          droppedFrames: d.droppedFrames + 14,
          lastError: reason,
        }
      : d
  );
}

export function formatDuration(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = Math.floor(totalSeconds % 60);
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
}
