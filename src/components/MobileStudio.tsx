import React, { useMemo, useState } from 'react';
import {
  BatteryCharging,
  Camera,
  Download,
  HardDrive,
  Home,
  Mic,
  MicOff,
  Moon,
  Plus,
  Radio,
  RefreshCw,
  Settings as SettingsIcon,
  Smartphone,
  Square,
  Sun,
  Video,
  Wifi,
} from 'lucide-react';
import { getPlatformById } from '../engine/platforms';
import { calculateStreamHealth, formatDuration } from '../engine/streamEngine';
import type {
  AudioChannel,
  DestinationProfile,
  EncoderConfig,
  LocalSecuritySettings,
  RecordingEntry,
  SceneDefinition,
} from '../engine/types';
import { BrandMark } from './BrandMark';
import { LivePreviewCanvas } from './LivePreviewCanvas';
import { PlatformIcon } from './PlatformIcon';

export type MobileTab = 'home' | 'studio' | 'platforms' | 'settings';

interface MobileStudioProps {
  activeTab: MobileTab;
  onTabChange: (tab: MobileTab) => void;
  isStreaming: boolean;
  isRecording: boolean;
  streamElapsedSec: number;
  destinations: DestinationProfile[];
  encoder: EncoderConfig;
  scenes: SceneDefinition[];
  activeSceneId: string;
  audioChannels: AudioChannel[];
  recordings: RecordingEntry[];
  settings: LocalSecuritySettings;
  liveMediaStream: MediaStream | null;
  onStartStopStream: () => void;
  onStartStopRecording: () => void;
  onToggleDestinationEnabled: (id: string) => void;
  onStartSingleDestination: (id: string) => void;
  onStopSingleDestination: (id: string) => void;
  onOpenAddDestination: () => void;
  onUpdateEncoder: (patch: Partial<EncoderConfig>) => void;
  onUpdateAudioChannel: (id: string, patch: Partial<AudioChannel>) => void;
  onUpdateSettings: (patch: Partial<LocalSecuritySettings>) => void;
  onOpenMobileGetApp?: () => void;
  isPWAInstalled?: boolean;
}

export const MobileStudio: React.FC<MobileStudioProps> = ({
  activeTab,
  onTabChange,
  isStreaming,
  isRecording,
  streamElapsedSec,
  destinations,
  encoder,
  scenes,
  activeSceneId,
  audioChannels,
  recordings,
  settings,
  liveMediaStream,
  onStartStopStream,
  onStartStopRecording,
  onToggleDestinationEnabled,
  onStartSingleDestination,
  onStopSingleDestination,
  onOpenAddDestination,
  onUpdateEncoder,
  onUpdateAudioChannel,
  onUpdateSettings,
  onOpenMobileGetApp,
  isPWAInstalled = false,
}) => {
  const [cameraLens, setCameraLens] = useState<'Front Wide (1080p)' | 'Rear Main (4K)'>('Front Wide (1080p)');
  const [landscapeMode, setLandscapeMode] = useState(false);

  const activeScene = useMemo(
    () => scenes.find((s) => s.id === activeSceneId) ?? scenes[0],
    [scenes, activeSceneId]
  );

  const health = useMemo(
    () => calculateStreamHealth(destinations, encoder),
    [destinations, encoder]
  );

  const micChannel = audioChannels[0];
  const micMuted = micChannel?.muted ?? false;

  const toggleMic = () => {
    if (micChannel) {
      onUpdateAudioChannel(micChannel.id, { muted: !micChannel.muted });
    }
  };

  const flipCamera = () => {
    setCameraLens((prev) =>
      prev === 'Front Wide (1080p)' ? 'Rear Main (4K)' : 'Front Wide (1080p)'
    );
  };

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Orientation & Ergonomics Switcher */}
      <div className="flex items-center justify-between gap-2 w-full max-w-2xl px-1">
        <div className="text-xs text-slate-600 dark:text-slate-400 truncate">
          Mobile UI · Android & iOS
        </div>
        <button
          type="button"
          onClick={() => setLandscapeMode((v) => !v)}
          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#151821] text-xs font-medium flex items-center gap-1.5 hover:border-violet-500/50 transition-colors whitespace-nowrap shrink-0"
        >
          <Smartphone className={`w-3.5 h-3.5 transition-transform ${landscapeMode ? 'rotate-90' : ''}`} />
          <span>{landscapeMode ? 'Landscape' : 'Portrait'}</span>
        </button>
      </div>

      {/* Responsive Mobile Device Frame */}
      <div
        className={`w-full transition-all duration-200 rounded-[24px] sm:rounded-[28px] border-2 border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D0F14] overflow-hidden shadow-2xl flex flex-col ${
          landscapeMode
            ? 'max-w-[740px] h-[440px]'
            : 'max-w-[400px] h-[calc(100dvh-185px)] min-h-[520px] sm:h-[700px]'
        }`}
      >
        {/* Compact Mobile Top Bar */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-white/10 bg-white/90 dark:bg-[#141720]/95 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <BrandMark size={26} />
            <span className="font-display font-bold text-sm text-slate-900 dark:text-white">
              Hyei1MultiStream
            </span>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-300">
            <span>{isStreaming ? formatDuration(streamElapsedSec) : 'STANDBY'}</span>
          </div>
        </div>

        {/* Mobile Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {activeTab === 'home' && (
            <>
              <div className="rounded-2xl bg-gradient-to-br from-violet-700 to-purple-950 text-white p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-violet-200">Device Broadcast Ready</span>
                  <span className="text-xs font-mono tabular-nums">{health.liveCount} live</span>
                </div>
                <div className="text-xl font-display font-bold tracking-tight">
                  {isStreaming ? 'Broadcasting Live' : 'One Tap Multistream'}
                </div>
                <p className="text-xs text-violet-100/90 leading-relaxed">
                  Local Flutter + Rust mobile pipeline · Direct RTMPS output without cloud relay.
                </p>
                <button
                  type="button"
                  onClick={onStartStopStream}
                  className={`w-full min-h-[48px] rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors ${
                    isStreaming
                      ? 'bg-rose-600 hover:bg-rose-500 text-white'
                      : 'bg-white text-violet-950 hover:bg-violet-50'
                  }`}
                >
                  {isStreaming ? <Square className="w-4 h-4 fill-current" /> : <Radio className="w-4 h-4" />}
                  {isStreaming ? 'End Broadcast' : 'Start Broadcast'}
                </button>
              </div>

              {/* Battery & Network Monitor Cards */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161A24] p-4 space-y-1">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Battery & Thermal</span>
                    <BatteryCharging className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className="text-lg font-display font-bold tabular-nums text-slate-900 dark:text-white">
                    86% · 34°C
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Nominal MediaCodec</div>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161A24] p-4 space-y-1">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Network Health</span>
                    <Wifi className="w-4 h-4 text-violet-500" />
                  </div>
                  <div className="text-lg font-display font-bold tabular-nums text-slate-900 dark:text-white">
                    {health.aggregateUploadMbps > 0 ? `${health.aggregateUploadMbps} Mbps` : 'Wi-Fi 6E'}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">18 ms jitter</div>
                </div>
              </div>

              {/* Active Platforms Summary */}
              <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161A24] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-900 dark:text-white">
                    Destination Cards ({destinations.filter((d) => d.enabled).length} armed)
                  </span>
                  <button
                    type="button"
                    onClick={() => onTabChange('platforms')}
                    className="text-xs font-medium text-violet-600 dark:text-violet-400"
                  >
                    Manage
                  </button>
                </div>
                <div className="space-y-2">
                  {destinations.slice(0, 3).map((d) => (
                    <div key={d.id} className="flex items-center justify-between py-1.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <PlatformIcon platformId={d.platformId} size={30} />
                        <span className="text-xs font-medium truncate text-slate-800 dark:text-slate-200">
                          {d.label}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        {d.status.toUpperCase()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {onOpenMobileGetApp && (
                <button
                  type="button"
                  onClick={onOpenMobileGetApp}
                  className="w-full min-h-[48px] rounded-2xl border border-violet-500/35 bg-violet-500/10 hover:bg-violet-500/20 px-4 py-3 flex items-center justify-between text-left transition-colors"
                >
                  <div>
                    <div className="text-xs font-semibold text-violet-700 dark:text-violet-300">
                      {isPWAInstalled ? 'Android APK Build Guide' : 'Install on Phone / Android APK'}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400">
                      {isPWAInstalled
                        ? 'Download local Flutter + Rust arm64-v8a build script'
                        : 'Add standalone PWA to home screen or get APK build script'}
                    </div>
                  </div>
                  <Download className="w-4 h-4 text-violet-500 shrink-0" />
                </button>
              )}
            </>
          )}

          {activeTab === 'studio' && (
            <div className={`grid gap-4 ${landscapeMode ? 'grid-cols-2 items-start' : 'grid-cols-1'}`}>
              <LivePreviewCanvas
                compact
                isStreaming={isStreaming}
                isRecording={isRecording}
                activeScene={activeScene}
                encoder={encoder}
                micMuted={micMuted}
                cameraSource={cameraLens}
                screenSource="Mobile Screen"
                liveStreamStream={liveMediaStream}
              />

              <div className="space-y-3">
                {/* Large Touch Controls */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={flipCamera}
                    className="min-h-[52px] rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161A24] px-3 py-2 flex items-center justify-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100 active:scale-[0.98] transition-transform"
                  >
                    <RefreshCw className="w-4 h-4 text-violet-500" />
                    Flip Camera
                  </button>

                  <button
                    type="button"
                    onClick={toggleMic}
                    className={`min-h-[52px] rounded-2xl border px-3 py-2 flex items-center justify-center gap-2 text-xs font-semibold active:scale-[0.98] transition-transform ${
                      micMuted
                        ? 'border-rose-500/40 bg-rose-500/15 text-rose-500'
                        : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#161A24] text-slate-800 dark:text-slate-100'
                    }`}
                  >
                    {micMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-violet-500" />}
                    {micMuted ? 'Unmute Mic' : 'Mute Mic'}
                  </button>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161A24] p-3.5 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                    <Camera className="w-4 h-4 text-violet-500" /> Active Lens
                  </span>
                  <span className="font-mono font-medium text-slate-900 dark:text-white">{cameraLens}</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={onStartStopRecording}
                    className={`min-h-[52px] rounded-2xl border text-xs font-semibold flex items-center justify-center gap-2 ${
                      isRecording
                        ? 'border-violet-500 bg-violet-600/15 text-violet-500'
                        : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#161A24] text-slate-800 dark:text-slate-100'
                    }`}
                  >
                    <HardDrive className="w-4 h-4" />
                    {isRecording ? 'Stop Rec' : 'Record'}
                  </button>

                  <button
                    type="button"
                    onClick={onStartStopStream}
                    className={`min-h-[52px] rounded-2xl text-xs font-semibold flex items-center justify-center gap-2 text-white ${
                      isStreaming ? 'bg-rose-600 hover:bg-rose-500' : 'bg-violet-600 hover:bg-violet-500'
                    }`}
                  >
                    {isStreaming ? <Square className="w-4 h-4 fill-current" /> : <Radio className="w-4 h-4" />}
                    {isStreaming ? 'Stop Live' : 'Go Live'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'platforms' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Streaming Platforms
                </h3>
                <button
                  type="button"
                  onClick={onOpenAddDestination}
                  className="min-h-[40px] px-3 rounded-xl bg-violet-600 text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>

              {destinations.map((dest) => {
                const plat = getPlatformById(dest.platformId);
                return (
                  <div
                    key={dest.id}
                    className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161A24] p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <PlatformIcon platformId={dest.platformId} size={36} />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold truncate text-slate-900 dark:text-white">
                            {dest.label}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {plat.protocol} · {dest.targetBitrateKbps ?? encoder.videoBitrateKbps} kbps
                          </div>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono font-semibold text-violet-500">
                        {dest.status.toUpperCase()}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-white/5">
                      <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer min-h-[40px]">
                        <input
                          type="checkbox"
                          checked={dest.enabled}
                          onChange={() => onToggleDestinationEnabled(dest.id)}
                          className="rounded border-slate-400 text-violet-600"
                        />
                        Include in Go Live
                      </label>
                      {dest.status === 'live' ? (
                        <button
                          type="button"
                          onClick={() => onStopSingleDestination(dest.id)}
                          className="min-h-[40px] px-3.5 rounded-xl bg-rose-600 text-white text-xs font-semibold"
                        >
                          Stop
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onStartSingleDestination(dest.id)}
                          className="min-h-[40px] px-3.5 rounded-xl bg-violet-600/15 text-violet-600 dark:text-violet-300 text-xs font-semibold"
                        >
                          Connect
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161A24] p-4 space-y-3">
                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                  Simplified Mobile Encoder
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(['1280x720', '1920x1080', '1080x1920'] as const).map((res) => (
                    <button
                      key={res}
                      type="button"
                      onClick={() => onUpdateEncoder({ resolution: res })}
                      className={`min-h-[44px] rounded-xl text-xs font-mono border ${
                        encoder.resolution === res
                          ? 'border-violet-500 bg-violet-600/15 text-violet-600 dark:text-violet-300'
                          : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {res}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => onUpdateEncoder({ fps: encoder.fps === 60 ? 30 : 60 })}
                    className="min-h-[44px] rounded-xl text-xs font-mono border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200"
                  >
                    {encoder.fps} FPS
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161A24] p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-900 dark:text-white">
                    Local Recordings ({recordings.length})
                  </span>
                  <span className="text-[11px] font-mono text-slate-500">On-Device Only</span>
                </div>
                {recordings.slice(0, 2).map((r) => (
                  <div key={r.id} className="text-xs py-1.5 border-t border-slate-100 dark:border-white/5 flex items-center justify-between gap-2">
                    <span className="truncate text-slate-700 dark:text-slate-200">{r.title}</span>
                    <span className="font-mono tabular-nums text-slate-500 shrink-0">{r.sizeMb} MB</span>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161A24] p-4 flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">Theme Mode</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Keystore vault active</div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
                  }
                  className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-medium flex items-center gap-2"
                >
                  {settings.theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                  {settings.theme === 'dark' ? 'Dark' : 'Light'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Fixed Mobile Bottom Navigation Bar */}
        <nav
          aria-label="Mobile studio bottom navigation"
          className="grid grid-cols-4 border-t border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#141720]/95 backdrop-blur-md"
        >
          {(
            [
              { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" /> },
              { id: 'studio', label: 'Studio', icon: <Video className="w-5 h-5" /> },
              { id: 'platforms', label: 'Platforms', icon: <Radio className="w-5 h-5" /> },
              { id: 'settings', label: 'Settings', icon: <SettingsIcon className="w-5 h-5" /> },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`min-h-[58px] flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                  active
                    ? 'text-violet-600 dark:text-violet-400'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
