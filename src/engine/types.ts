export type PlatformId =
  | 'youtube'
  | 'facebook'
  | 'instagram'
  | 'tiktok'
  | 'twitch'
  | 'x'
  | 'linkedin'
  | 'kick'
  | 'rumble'
  | 'dailymotion'
  | 'weibo'
  | 'rednote'
  | 'custom-rtmp'
  | 'custom-rtmps';

export type IngestProtocol = 'RTMP' | 'RTMPS';

export type EligibilityStatus =
  | 'Standard RTMP/RTMPS'
  | 'Official API / Creator Approval'
  | 'Professional Account Required'
  | 'Regional & Verification Gated';

export interface PlatformCatalogEntry {
  id: PlatformId;
  name: string;
  protocol: IngestProtocol;
  defaultIngestUrl: string;
  maxRecommendedBitrateKbps: number;
  supportsVertical: boolean;
  eligibility: EligibilityStatus;
  verificationNotes: string;
  iconPath?: string;
  accentHex: string;
  shortCode: string;
}

export type DestinationStatus = 'offline' | 'connecting' | 'live' | 'reconnecting' | 'error';

export interface DestinationProfile {
  id: string;
  platformId: PlatformId;
  label: string;
  ingestUrl: string;
  maskedKey: string;
  enabled: boolean;
  status: DestinationStatus;
  targetBitrateKbps: number | null; // null = inherit primary encoder bitrate (tee packet reuse)
  verticalCrop: boolean;
  droppedFrames: number;
  uptimeSeconds: number;
  lastError: string | null;
  credentialVerified: boolean;
}

export type ResolutionOption = '1920x1080' | '1280x720' | '3840x2160' | '1080x1920';
export type HardwareEncoderOption = 'auto' | 'nvenc' | 'videotoolbox' | 'vaapi' | 'mediacodec' | 'x264';
export type EncoderPresetOption = 'quality' | 'balanced' | 'low-latency';

export interface EncoderConfig {
  resolution: ResolutionOption;
  fps: 30 | 60;
  videoBitrateKbps: number;
  audioBitrateKbps: 128 | 192 | 256 | 320;
  hardwareEncoder: HardwareEncoderOption;
  preset: EncoderPresetOption;
  keyframeIntervalSec: 2 | 4;
}

export interface PipelineBranch {
  branchId: string;
  mode: 'shared-tee' | 'separate-transcode';
  videoBitrateKbps: number;
  resolution: ResolutionOption;
  destinationIds: string[];
  destinationLabels: string[];
}

export interface PipelinePlan {
  branches: PipelineBranch[];
  totalUploadKbps: number;
  reusedCount: number;
  transcodeCount: number;
  warnings: string[];
}

export interface SceneDefinition {
  id: string;
  name: string;
  cameraEnabled: boolean;
  screenEnabled: boolean;
  overlayEnabled: boolean;
  cameraLayout: 'fullscreen' | 'pip-bottom-right' | 'split' | 'brb-slate';
}

export interface AudioChannel {
  id: string;
  name: string;
  gainPercent: number;
  muted: boolean;
  peakLevel: number;
}

export interface RecordingEntry {
  id: string;
  title: string;
  createdAt: string;
  durationSeconds: number;
  sizeMb: number;
  format: 'MKV' | 'MP4';
  resolution: ResolutionOption;
  fps: 30 | 60;
  localPath: string;
}

export interface LocalSecuritySettings {
  theme: 'dark' | 'light';
  autoReconnect: boolean;
  reconnectIntervalSec: number;
  encryptVaultEnabled: boolean;
  redactKeysInDiagnostics: boolean;
  telemetryDisabled: boolean;
  recordingDirectory: string;
  maxRecordingStorageGb: number;
  lowLatencyTcpNoDelay: boolean;
}
