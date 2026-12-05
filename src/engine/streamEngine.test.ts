import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateStreamHealth,
  formatDuration,
  maskStreamKey,
  planEncoderPipelines,
  simulateDestinationFault,
  stopSingleDestination,
  validateDestinationInput,
} from './streamEngine';
import { buildAndroidApkScript, getMobileLaunchUrl, SHARED_APP_ORIGIN } from './mobileDistribution';
import type { DestinationProfile, EncoderConfig } from './types';

const baseEncoder: EncoderConfig = {
  resolution: '1920x1080',
  fps: 60,
  videoBitrateKbps: 6000,
  audioBitrateKbps: 192,
  hardwareEncoder: 'auto',
  preset: 'quality',
  keyframeIntervalSec: 2,
};

const sampleDestinations: DestinationProfile[] = [
  {
    id: 'd1',
    platformId: 'youtube',
    label: 'YouTube Main',
    ingestUrl: 'rtmps://a.rtmps.youtube.com/live2',
    maskedKey: '••••••••98ab',
    enabled: true,
    status: 'live',
    targetBitrateKbps: null,
    verticalCrop: false,
    droppedFrames: 0,
    uptimeSeconds: 120,
    lastError: null,
    credentialVerified: true,
  },
  {
    id: 'd2',
    platformId: 'twitch',
    label: 'Twitch Channel',
    ingestUrl: 'rtmps://live.twitch.tv/app',
    maskedKey: '••••••••44ef',
    enabled: true,
    status: 'live',
    targetBitrateKbps: null,
    verticalCrop: false,
    droppedFrames: 2,
    uptimeSeconds: 120,
    lastError: null,
    credentialVerified: true,
  },
  {
    id: 'd3',
    platformId: 'instagram',
    label: 'Instagram Vertical',
    ingestUrl: 'rtmps://live-upload.instagram.com:443/rtmp',
    maskedKey: '••••••••11zz',
    enabled: true,
    status: 'live',
    targetBitrateKbps: 4000,
    verticalCrop: true,
    droppedFrames: 0,
    uptimeSeconds: 118,
    lastError: null,
    credentialVerified: true,
  },
];

test('maskStreamKey hides secret material and preserves only trailing 4 chars', () => {
  assert.equal(maskStreamKey('live_9988776655abcd'), '••••••••abcd');
  assert.equal(maskStreamKey('abc'), '••••');
  assert.equal(maskStreamKey('   '), '');
});

test('validateDestinationInput rejects non-RTMP URLs and short keys', () => {
  const invalid = validateDestinationInput({
    platformId: 'custom-rtmp',
    label: 'A',
    ingestUrl: 'https://not-rtmp.example.com',
    streamKey: '12',
    targetBitrateKbps: 200,
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.label);
  assert.ok(invalid.errors.ingestUrl);
  assert.ok(invalid.errors.streamKey);
  assert.ok(invalid.errors.targetBitrateKbps);

  const valid = validateDestinationInput({
    platformId: 'custom-rtmps',
    label: 'Home MediaMTX',
    ingestUrl: 'rtmps://stream.local:443/live',
    streamKey: 'secret-key-2026',
    targetBitrateKbps: 6500,
  });
  assert.equal(valid.valid, true);
});

test('planEncoderPipelines reuses primary encoded stream for compatible destinations and branches vertical/custom bitrates', () => {
  const plan = planEncoderPipelines(baseEncoder, sampleDestinations);
  assert.equal(plan.reusedCount, 2);
  assert.equal(plan.transcodeCount, 1);
  assert.equal(plan.branches.length, 2);

  const teeBranch = plan.branches.find((b) => b.mode === 'shared-tee');
  assert.ok(teeBranch);
  assert.deepEqual(teeBranch.destinationIds, ['d1', 'd2']);

  const verticalBranch = plan.branches.find((b) => b.mode === 'separate-transcode');
  assert.ok(verticalBranch);
  assert.equal(verticalBranch.resolution, '1080x1920');
  assert.equal(verticalBranch.videoBitrateKbps, 4000);
});

test('stopSingleDestination and simulateDestinationFault isolate failures without stopping sibling destinations', () => {
  const afterFault = simulateDestinationFault(sampleDestinations, 'd2');
  assert.equal(afterFault[0].status, 'live');
  assert.equal(afterFault[1].status, 'reconnecting');
  assert.equal(afterFault[2].status, 'live');

  const afterStop = stopSingleDestination(afterFault, 'd1');
  assert.equal(afterStop[0].status, 'offline');
  assert.equal(afterStop[1].status, 'reconnecting');
  assert.equal(afterStop[2].status, 'live');

  const health = calculateStreamHealth(afterStop, baseEncoder);
  assert.equal(health.overall, 'Degraded');
  assert.equal(health.liveCount, 1);
  assert.equal(health.reconnectingCount, 1);
});

test('formatDuration outputs zero-padded HH:MM:SS', () => {
  assert.equal(formatDuration(0), '00:00:00');
  assert.equal(formatDuration(3665), '01:01:05');
});

test('getMobileLaunchUrl resolves hosted origin and replaces localhost with shared app origin', () => {
  assert.equal(getMobileLaunchUrl('http://localhost:3000'), `${SHARED_APP_ORIGIN}/?autostart=mobile`);
  assert.equal(getMobileLaunchUrl('https://stream.example.org/'), 'https://stream.example.org/?autostart=mobile');
});

test('buildAndroidApkScript emits reproducible cargo-ndk and flutter split-abi build commands', () => {
  const script = buildAndroidApkScript();
  assert.match(script, /cargo ndk -t arm64-v8a/);
  assert.match(script, /flutter build apk --release --split-per-abi/);
  assert.match(script, /sha256sum app-arm64-v8a-release\.apk/);
});
