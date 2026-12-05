import type {
  AudioChannel,
  DestinationProfile,
  EncoderConfig,
  LocalSecuritySettings,
  RecordingEntry,
  SceneDefinition,
} from '../engine/types';

export const INITIAL_ENCODER: EncoderConfig = {
  resolution: '1920x1080',
  fps: 60,
  videoBitrateKbps: 6000,
  audioBitrateKbps: 192,
  hardwareEncoder: 'auto',
  preset: 'quality',
  keyframeIntervalSec: 2,
};

export const INITIAL_DESTINATIONS: DestinationProfile[] = [
  {
    id: 'dest-yt-main',
    platformId: 'youtube',
    label: 'YouTube — Main Channel',
    ingestUrl: 'rtmps://a.rtmps.youtube.com/live2',
    maskedKey: '••••••••98a4',
    enabled: true,
    status: 'offline',
    targetBitrateKbps: null,
    verticalCrop: false,
    droppedFrames: 0,
    uptimeSeconds: 0,
    lastError: null,
    credentialVerified: true,
  },
  {
    id: 'dest-tw-live',
    platformId: 'twitch',
    label: 'Twitch — Creator Stream',
    ingestUrl: 'rtmps://live.twitch.tv/app',
    maskedKey: '••••••••41c9',
    enabled: true,
    status: 'offline',
    targetBitrateKbps: null,
    verticalCrop: false,
    droppedFrames: 0,
    uptimeSeconds: 0,
    lastError: null,
    credentialVerified: true,
  },
  {
    id: 'dest-kick-live',
    platformId: 'kick',
    label: 'Kick — Live Stage',
    ingestUrl: 'rtmps://fa723fc1b171.global-contribute.live-video.net/app',
    maskedKey: '••••••••77e2',
    enabled: true,
    status: 'offline',
    targetBitrateKbps: null,
    verticalCrop: false,
    droppedFrames: 0,
    uptimeSeconds: 0,
    lastError: null,
    credentialVerified: true,
  },
  {
    id: 'dest-ig-vert',
    platformId: 'instagram',
    label: 'Instagram — Vertical Feed',
    ingestUrl: 'rtmps://live-upload.instagram.com:443/rtmp',
    maskedKey: '••••••••30f1',
    enabled: false,
    status: 'offline',
    targetBitrateKbps: 4000,
    verticalCrop: true,
    droppedFrames: 0,
    uptimeSeconds: 0,
    lastError: null,
    credentialVerified: true,
  },
  {
    id: 'dest-rtmps-lan',
    platformId: 'custom-rtmps',
    label: 'Local MediaMTX Relay',
    ingestUrl: 'rtmps://192.168.1.40:443/live',
    maskedKey: '••••••••d208',
    enabled: false,
    status: 'offline',
    targetBitrateKbps: null,
    verticalCrop: false,
    droppedFrames: 0,
    uptimeSeconds: 0,
    lastError: null,
    credentialVerified: true,
  },
];

export const INITIAL_SCENES: SceneDefinition[] = [
  {
    id: 'scene-main',
    name: 'Main Camera + Audio',
    cameraEnabled: true,
    screenEnabled: false,
    overlayEnabled: true,
    cameraLayout: 'fullscreen',
  },
  {
    id: 'scene-desktop-pip',
    name: 'Screen Capture + Camera PiP',
    cameraEnabled: true,
    screenEnabled: true,
    overlayEnabled: true,
    cameraLayout: 'pip-bottom-right',
  },
  {
    id: 'scene-split',
    name: 'Dual Split Studio',
    cameraEnabled: true,
    screenEnabled: true,
    overlayEnabled: false,
    cameraLayout: 'split',
  },
  {
    id: 'scene-brb',
    name: 'Be Right Back Slate',
    cameraEnabled: false,
    screenEnabled: false,
    overlayEnabled: true,
    cameraLayout: 'brb-slate',
  },
];

export const INITIAL_AUDIO_CHANNELS: AudioChannel[] = [
  { id: 'mic-1', name: 'Primary Microphone', gainPercent: 84, muted: false, peakLevel: 0.62 },
  { id: 'sys-1', name: 'Desktop & App Audio', gainPercent: 68, muted: false, peakLevel: 0.38 },
  { id: 'media-1', name: 'Local Media Deck', gainPercent: 50, muted: true, peakLevel: 0.0 },
];

export const INITIAL_RECORDINGS: RecordingEntry[] = [
  {
    id: 'rec-2026-01',
    title: 'Product Launch Multistream Rehearsal',
    createdAt: '2026-12-03 19:40',
    durationSeconds: 1842,
    sizeMb: 1290,
    format: 'MKV',
    resolution: '1920x1080',
    fps: 60,
    localPath: '~/Videos/Hyei1MultiStream/2026-12-03_rehearsal.mkv',
  },
  {
    id: 'rec-2026-02',
    title: 'Rust FFmpeg Tee Benchmark Session',
    createdAt: '2026-12-01 14:15',
    durationSeconds: 645,
    sizeMb: 468,
    format: 'MP4',
    resolution: '1920x1080',
    fps: 60,
    localPath: '~/Videos/Hyei1MultiStream/2026-12-01_benchmark.mp4',
  },
];

export const INITIAL_SETTINGS: LocalSecuritySettings = {
  theme: 'dark',
  autoReconnect: true,
  reconnectIntervalSec: 5,
  encryptVaultEnabled: true,
  redactKeysInDiagnostics: true,
  telemetryDisabled: true,
  recordingDirectory: '~/Videos/Hyei1MultiStream',
  maxRecordingStorageGb: 50,
  lowLatencyTcpNoDelay: true,
};

export interface DistributionChannelSpec {
  vendor: string;
  osFamily: 'Desktop' | 'Mobile' | 'Web & Source';
  artifacts: string[];
  submissionStatus: 'Prepared for Submission' | 'In Compliance Review Prep' | 'Direct Checksum Release';
  requirements: string[];
}

export const DISTRIBUTION_SPECS: DistributionChannelSpec[] = [
  {
    vendor: 'Microsoft',
    osFamily: 'Desktop',
    artifacts: ['Hyei1MultiStream-Setup-x64.exe', 'Hyei1MultiStream-x64.msix', 'Microsoft Store Partner Package'],
    submissionStatus: 'Prepared for Submission',
    requirements: [
      'Windows 10/11 (x64 & ARM64) code-signed MSIX manifest',
      'Microphone, Webcam & Loopback Audio capability declarations',
      'Local-only privacy disclosure (no cloud telemetry or account lock-in)',
    ],
  },
  {
    vendor: 'realme',
    osFamily: 'Mobile',
    artifacts: ['hyei1multistream-arm64-v8a.apk', 'hyei1multistream-release.aab'],
    submissionStatus: 'In Compliance Review Prep',
    requirements: [
      'realme App Market (HeyTap / ColorOS / realme UI) package signing & APK/AAB validation',
      'Android 11–15 foreground service types (camera, microphone, mediaProjection)',
      'Battery optimization whitelist prompt & thermal throttling safeguards',
    ],
  },
  {
    vendor: 'Google',
    osFamily: 'Mobile',
    artifacts: ['hyei1multistream-play-release.aab', 'Play Store Listing & Data Safety Form'],
    submissionStatus: 'Prepared for Submission',
    requirements: [
      'Google Play App Bundle targeting latest Android API level',
      'Data Safety declaration: zero user data collected or shared with third parties',
      'Closed testing track verification & 16 KB page-size native Rust .so alignment',
    ],
  },
  {
    vendor: 'Apple',
    osFamily: 'Desktop',
    artifacts: ['Hyei1MultiStream-Universal.dmg', 'Hyei1MultiStream-macOS.pkg', 'Hyei1MultiStream-iOS.ipa'],
    submissionStatus: 'In Compliance Review Prep',
    requirements: [
      'Universal macOS binary (Apple Silicon + Intel) with Hardened Runtime & Notarization',
      'iOS IPA signed via Xcode / App Store Connect with ReplayKit broadcast extension',
      'App Privacy Nutrition Label: Data Not Collected; explicit camera/mic usage strings',
    ],
  },
  {
    vendor: 'Internet & GitHub',
    osFamily: 'Web & Source',
    artifacts: ['SHA256SUMS.txt', 'Linux AppImage / Flatpak / .tar.zst', 'GPL-3.0-or-later Source Archive'],
    submissionStatus: 'Direct Checksum Release',
    requirements: [
      'Reproducible Rust + Flutter build instructions in repository documentation',
      'SHA-256 verification checksums & GPG-signed release tags',
      'Zero store dependency for direct Linux, Windows, macOS, and sideloaded Android builds',
    ],
  },
];
