import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Camera,
  Cpu,
  FolderOpen,
  HardDrive,
  Info,
  Layers,
  Mic,
  MicOff,
  Monitor,
  Play,
  Plus,
  Radio,
  RefreshCw,
  Settings as SettingsIcon,
  Shield,
  Sliders,
  Square,
  Sun,
  Moon,
  Trash2,
  Video,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getPlatformById } from '../engine/platforms';
import {
  calculateStreamHealth,
  formatDuration,
  planEncoderPipelines,
} from '../engine/streamEngine';
import type {
  AudioChannel,
  DestinationProfile,
  EncoderConfig,
  LocalSecuritySettings,
  RecordingEntry,
  SceneDefinition,
} from '../engine/types';
import { BrandIdentityShowcase, BrandMark } from './BrandMark';
import { LivePreviewCanvas } from './LivePreviewCanvas';
import { PlatformIcon } from './PlatformIcon';

export type DesktopTab =
  | 'studio'
  | 'destinations'
  | 'encoder'
  | 'recordings'
  | 'settings'
  | 'about';

interface DesktopStudioProps {
  activeTab: DesktopTab;
  onTabChange: (tab: DesktopTab) => void;
  isStreaming: boolean;
  isRecording: boolean;
  streamElapsedSec: number;
  recElapsedSec: number;
  destinations: DestinationProfile[];
  encoder: EncoderConfig;
  scenes: SceneDefinition[];
  activeSceneId: string;
  audioChannels: AudioChannel[];
  recordings: RecordingEntry[];
  settings: LocalSecuritySettings;
  cameraSource: string;
  screenSource: string;
  liveMediaStream: MediaStream | null;
  mediaSourceError: string | null;
  onStartStopStream: () => void;
  onStartStopRecording: () => void;
  onToggleDestinationEnabled: (id: string) => void;
  onStopSingleDestination: (id: string) => void;
  onStartSingleDestination: (id: string) => void;
  onSimulateFault: (id: string) => void;
  onRemoveDestination: (id: string) => void;
  onOpenAddDestination: () => void;
  onUpdateDestinationBitrate: (id: string, bitrate: number | null) => void;
  onUpdateEncoder: (patch: Partial<EncoderConfig>) => void;
  onSelectScene: (id: string) => void;
  onUpdateAudioChannel: (id: string, patch: Partial<AudioChannel>) => void;
  onDeleteRecording: (id: string) => void;
  onUpdateSettings: (patch: Partial<LocalSecuritySettings>) => void;
  onChangeCameraSource: (src: string) => void;
  onChangeScreenSource: (src: string) => void;
  onRequestBrowserCamera: () => void;
  onRequestBrowserScreen: () => void;
  onReleaseMediaCapture: () => void;
}

export const DesktopStudio: React.FC<DesktopStudioProps> = ({
  activeTab,
  onTabChange,
  isStreaming,
  isRecording,
  streamElapsedSec,
  recElapsedSec,
  destinations,
  encoder,
  scenes,
  activeSceneId,
  audioChannels,
  recordings,
  settings,
  cameraSource,
  screenSource,
  liveMediaStream,
  mediaSourceError,
  onStartStopStream,
  onStartStopRecording,
  onToggleDestinationEnabled,
  onStopSingleDestination,
  onStartSingleDestination,
  onSimulateFault,
  onRemoveDestination,
  onOpenAddDestination,
  onUpdateDestinationBitrate,
  onUpdateEncoder,
  onSelectScene,
  onUpdateAudioChannel,
  onDeleteRecording,
  onUpdateSettings,
  onChangeCameraSource,
  onChangeScreenSource,
  onRequestBrowserCamera,
  onRequestBrowserScreen,
  onReleaseMediaCapture,
}) => {
  const [selectedRecording, setSelectedRecording] = useState<RecordingEntry | null>(null);
  const [clearedCacheNotice, setClearedCacheNotice] = useState(false);

  const activeScene = useMemo(
    () => scenes.find((s) => s.id === activeSceneId) ?? scenes[0],
    [scenes, activeSceneId]
  );

  const health = useMemo(
    () => calculateStreamHealth(destinations, encoder),
    [destinations, encoder]
  );

  const pipelinePlan = useMemo(
    () => planEncoderPipelines(encoder, destinations),
    [encoder, destinations]
  );

  const primaryMic = audioChannels[0];
  const micMuted = primaryMic?.muted ?? false;

  const navItems: { id: DesktopTab; label: string; icon: React.ReactNode }[] = [
    { id: 'studio', label: 'Studio', icon: <Video className="w-4 h-4" /> },
    { id: 'destinations', label: 'Destinations', icon: <Radio className="w-4 h-4" /> },
    { id: 'encoder', label: 'Encoder', icon: <Sliders className="w-4 h-4" /> },
    { id: 'recordings', label: 'Recordings', icon: <HardDrive className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <SettingsIcon className="w-4 h-4" /> },
    { id: 'about', label: 'About Hyei1MultiStream', icon: <Info className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-[760px] rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#11131B] overflow-hidden flex flex-col lg:flex-row shadow-xl">
      {/* Desktop Left Sidebar */}
      <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-[#0D0F14] flex flex-col justify-between p-4">
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-2 pt-1">
            <BrandMark size={34} />
            <div className="min-w-0">
              <div className="font-display font-bold text-sm tracking-tight text-slate-900 dark:text-white truncate">
                Hyei1MultiStream
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Desktop Studio · Local Engine
              </div>
            </div>
          </div>

          <nav aria-label="Desktop studio navigation" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1.5">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors text-left whitespace-nowrap ${
                    active
                      ? 'bg-violet-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block pt-6 border-t border-slate-200 dark:border-white/10 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">Engine Health</span>
            <span
              className={`font-semibold ${
                health.overall === 'Nominal'
                  ? 'text-emerald-500'
                  : health.overall === 'Degraded'
                  ? 'text-amber-500'
                  : 'text-slate-400'
              }`}
            >
              {health.overall}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">Upstream</span>
            <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
              {health.aggregateUploadMbps.toFixed(2)} Mbps
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">Active Outputs</span>
            <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
              {health.liveCount} / {destinations.filter((d) => d.enabled).length}
            </span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col bg-slate-50/70 dark:bg-[#12151E]">
        {/* Studio Top Action Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-white/10 bg-white dark:bg-[#151822]">
          <div>
            <h2 className="text-lg font-display font-semibold tracking-tight text-slate-900 dark:text-white">
              {navItems.find((i) => i.id === activeTab)?.label}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Rust + FFmpeg local pipeline · Zero cloud relay · Session {formatDuration(streamElapsedSec)}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onStartStopRecording}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 border transition-colors whitespace-nowrap shrink-0 ${
                isRecording
                  ? 'border-violet-500 bg-violet-600/15 text-violet-500 dark:text-violet-300'
                  : 'border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5'
              }`}
            >
              {isRecording ? <Square className="w-3.5 h-3.5 fill-current" /> : <HardDrive className="w-3.5 h-3.5" />}
              {isRecording ? `Stop Recording (${formatDuration(recElapsedSec)})` : 'Record Locally'}
            </button>

            <button
              type="button"
              onClick={onStartStopStream}
              className={`px-5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                isStreaming
                  ? 'bg-rose-600 hover:bg-rose-500 text-white'
                  : 'bg-violet-600 hover:bg-violet-500 text-white'
              }`}
            >
              {isStreaming ? <Square className="w-3.5 h-3.5 fill-current" /> : <Radio className="w-3.5 h-3.5" />}
              {isStreaming ? 'Stop Streaming' : 'Start Streaming'}
            </button>
          </div>
        </div>

        {/* Tab Viewports */}
        <div className="p-6 flex-1 overflow-y-auto space-y-6">
          {activeTab === 'studio' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              {/* Left & Center Preview + Sources + Mixer */}
              <div className="xl:col-span-8 space-y-6">
                <LivePreviewCanvas
                  isStreaming={isStreaming}
                  isRecording={isRecording}
                  activeScene={activeScene}
                  encoder={encoder}
                  micMuted={micMuted}
                  cameraSource={cameraSource}
                  screenSource={screenSource}
                  liveStreamStream={liveMediaStream}
                />

                {/* Capture Sources & Live Hardware Controls */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161A25] p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                        <Camera className="w-4 h-4 text-violet-500" /> Camera & Screen Sources
                      </span>
                      {liveMediaStream && (
                        <button
                          type="button"
                          onClick={onReleaseMediaCapture}
                          className="text-xs text-rose-500 hover:underline"
                        >
                          Stop Live Device
                        </button>
                      )}
                    </div>

                    <div className="space-y-2.5">
                      <div>
                        <label htmlFor="desktop-cam-select" className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                          Camera Input
                        </label>
                        <select
                          id="desktop-cam-select"
                          value={cameraSource}
                          onChange={(e) => onChangeCameraSource(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D0F14] text-xs"
                        >
                          <option value="Studio Virtual Camera (1080p)">Studio Virtual Camera (1080p)</option>
                          <option value="Integrated Webcam (UVC)">Integrated Webcam (UVC)</option>
                          <option value="USB Capture HDMI Bridge">USB Capture HDMI Bridge</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="desktop-screen-select" className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                          Screen / Window Capture
                        </label>
                        <select
                          id="desktop-screen-select"
                          value={screenSource}
                          onChange={(e) => onChangeScreenSource(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D0F14] text-xs"
                        >
                          <option value="Display 1 (2560×1440)">Display 1 (2560×1440)</option>
                          <option value="Active Application Window">Active Application Window</option>
                          <option value="Secondary Monitor">Secondary Monitor</option>
                        </select>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={onRequestBrowserCamera}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-white/5 hover:bg-violet-500/15 text-slate-700 dark:text-slate-200 transition-colors flex items-center gap-1.5"
                        >
                          <Camera className="w-3.5 h-3.5" /> Test Live Webcam
                        </button>
                        <button
                          type="button"
                          onClick={onRequestBrowserScreen}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-white/5 hover:bg-violet-500/15 text-slate-700 dark:text-slate-200 transition-colors flex items-center gap-1.5"
                        >
                          <Monitor className="w-3.5 h-3.5" /> Capture Screen
                        </button>
                      </div>
                      {mediaSourceError && (
                        <p className="text-[11px] text-amber-500">{mediaSourceError}</p>
                      )}
                    </div>
                  </div>

                  {/* Audio Mixer */}
                  <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161A25] p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                        <Volume2 className="w-4 h-4 text-violet-500" /> Local Audio Mixer
                      </span>
                      <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        48 kHz · AAC {encoder.audioBitrateKbps} kbps
                      </span>
                    </div>

                    <div className="space-y-3">
                      {audioChannels.map((ch) => (
                        <div key={ch.id} className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate">
                              {ch.name}
                            </span>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-[11px] font-mono tabular-nums text-slate-500">
                                {ch.muted ? 'MUTED' : `${ch.gainPercent}%`}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateAudioChannel(ch.id, { muted: !ch.muted })}
                                aria-label={`${ch.muted ? 'Unmute' : 'Mute'} ${ch.name}`}
                                className={`p-1.5 rounded-lg transition-colors ${
                                  ch.muted
                                    ? 'bg-rose-500/15 text-rose-500'
                                    : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300'
                                }`}
                              >
                                {ch.id === 'mic-1' ? (
                                  ch.muted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />
                                ) : ch.muted ? (
                                  <VolumeX className="w-3.5 h-3.5" />
                                ) : (
                                  <Volume2 className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={ch.gainPercent}
                            aria-label={`${ch.name} volume`}
                            onChange={(e) =>
                              onUpdateAudioChannel(ch.id, { gainPercent: Number(e.target.value) })
                            }
                            className="w-full accent-violet-600"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Scenes, Health, Quick Destinations */}
              <div className="xl:col-span-4 space-y-5">
                {/* Scene Management */}
                <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161A25] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                      <Layers className="w-4 h-4 text-violet-500" /> Scene Management
                    </span>
                    <span className="text-[11px] text-slate-500">{scenes.length} scenes</span>
                  </div>
                  <div className="space-y-2">
                    {scenes.map((scene) => {
                      const selected = scene.id === activeSceneId;
                      return (
                        <button
                          key={scene.id}
                          type="button"
                          onClick={() => onSelectScene(scene.id)}
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg border text-left text-xs font-medium transition-colors ${
                            selected
                              ? 'border-violet-500 bg-violet-600/15 text-violet-700 dark:text-violet-200'
                              : 'border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                          }`}
                        >
                          <span>{scene.name}</span>
                          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                            {selected ? 'Active' : 'Switch'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Stream Health Indicators */}
                <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161A25] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                      <Activity className="w-4 h-4 text-violet-500" /> Stream Health
                    </span>
                    <span className="text-xs font-semibold text-violet-500">{health.overall}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-[#0D0F14]">
                      <div className="text-slate-500 dark:text-slate-400 text-[11px]">Encoder Preset</div>
                      <div className="font-mono font-semibold mt-0.5 uppercase">{encoder.hardwareEncoder}</div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-[#0D0F14]">
                      <div className="text-slate-500 dark:text-slate-400 text-[11px]">Dropped Frames</div>
                      <div className="font-mono tabular-nums font-semibold mt-0.5">{health.totalDroppedFrames}</div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-[#0D0F14]">
                      <div className="text-slate-500 dark:text-slate-400 text-[11px]">Tee Reuse</div>
                      <div className="font-mono tabular-nums font-semibold mt-0.5">{pipelinePlan.reusedCount} streams</div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-[#0D0F14]">
                      <div className="text-slate-500 dark:text-slate-400 text-[11px]">Total Upload</div>
                      <div className="font-mono tabular-nums font-semibold mt-0.5">
                        {(pipelinePlan.totalUploadKbps / 1000).toFixed(1)} Mbps
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Destination Controls */}
                <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161A25] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Configured Destinations
                    </span>
                    <button
                      type="button"
                      onClick={onOpenAddDestination}
                      className="text-xs font-medium text-violet-600 dark:text-violet-400 hover:underline flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>

                  <div className="space-y-2">
                    {destinations.map((dest) => (
                      <div
                        key={dest.id}
                        className="flex items-center justify-between gap-2.5 p-2.5 rounded-lg border border-slate-200 dark:border-white/10"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <PlatformIcon platformId={dest.platformId} size={28} />
                          <div className="min-w-0">
                            <div className="text-xs font-medium truncate text-slate-900 dark:text-white">
                              {dest.label}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                              {dest.status.toUpperCase()} · {dest.targetBitrateKbps ?? encoder.videoBitrateKbps} kbps
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {dest.status === 'live' || dest.status === 'reconnecting' ? (
                            <button
                              type="button"
                              onClick={() => onStopSingleDestination(dest.id)}
                              aria-label={`Stop ${dest.label}`}
                              className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-rose-600/15 text-rose-500 hover:bg-rose-600 hover:text-white transition-colors"
                            >
                              Stop
                            </button>
                          ) : (
                            <label className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={dest.enabled}
                                aria-label={`Enable ${dest.label}`}
                                onChange={() => onToggleDestinationEnabled(dest.id)}
                                className="rounded border-slate-400 text-violet-600 focus:ring-violet-500"
                              />
                            </label>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'destinations' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    Modular Destination Adapters ({destinations.length} configured)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Each output runs in an isolated Rust RTMP/RTMPS task. Stopping or reconnecting one target never interrupts others.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenAddDestination}
                  className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold flex items-center gap-2 transition-colors"
                >
                  <Plus className="w-4 h-4" /> Add Destination
                </button>
              </div>

              {pipelinePlan.warnings.length > 0 && (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-1">
                  {pipelinePlan.warnings.map((w, i) => (
                    <div key={i} className="text-xs text-amber-700 dark:text-amber-300 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{w}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-3">
                {destinations.map((dest) => {
                  const plat = getPlatformById(dest.platformId);
                  return (
                    <div
                      key={dest.id}
                      className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161A25] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <PlatformIcon platformId={dest.platformId} size={40} />
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-slate-900 dark:text-white">
                              {dest.label}
                            </span>
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              {plat.protocol} · {plat.eligibility}
                            </span>
                          </div>
                          <div className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                            {dest.ingestUrl} · Key {dest.maskedKey}
                          </div>
                          {dest.lastError && (
                            <div className="text-xs text-amber-500">{dest.lastError}</div>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 shrink-0">
                        <div className="flex items-center gap-2">
                          <label htmlFor={`bitrate-${dest.id}`} className="text-[11px] text-slate-500 dark:text-slate-400">
                            Bitrate
                          </label>
                          <select
                            id={`bitrate-${dest.id}`}
                            value={dest.targetBitrateKbps ?? 'inherit'}
                            onChange={(e) =>
                              onUpdateDestinationBitrate(
                                dest.id,
                                e.target.value === 'inherit' ? null : Number(e.target.value)
                              )
                            }
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D0F14] text-xs font-mono"
                          >
                            <option value="inherit">Reuse Primary ({encoder.videoBitrateKbps} kbps)</option>
                            <option value="3000">3000 kbps (Branch)</option>
                            <option value="4500">4500 kbps (Branch)</option>
                            <option value="6000">6000 kbps (Branch)</option>
                            <option value="8000">8000 kbps (Branch)</option>
                          </select>
                        </div>

                        <span
                          className={`text-xs font-mono font-semibold px-2.5 py-1 rounded-md ${
                            dest.status === 'live'
                              ? 'bg-emerald-500/15 text-emerald-500'
                              : dest.status === 'reconnecting'
                              ? 'bg-amber-500/15 text-amber-500'
                              : 'bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {dest.status.toUpperCase()}
                        </span>

                        {dest.status === 'live' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => onSimulateFault(dest.id)}
                              title="Simulate isolated network drop on this output only"
                              className="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-amber-500/30 text-amber-600 dark:text-amber-300 hover:bg-amber-500/10 flex items-center gap-1"
                            >
                              <RefreshCw className="w-3.5 h-3.5" /> Test Reconnect
                            </button>
                            <button
                              type="button"
                              onClick={() => onStopSingleDestination(dest.id)}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 text-white hover:bg-rose-500"
                            >
                              Stop Output
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onStartSingleDestination(dest.id)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-violet-600 text-white hover:bg-violet-500"
                          >
                            Start Output
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => onRemoveDestination(dest.id)}
                          aria-label={`Remove ${dest.label}`}
                          className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'encoder' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161A25] p-6 space-y-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                  <Cpu className="w-4 h-4 text-violet-500" /> FFmpeg & Hardware Encoder Configuration
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="enc-res" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                      Base Output Resolution
                    </label>
                    <select
                      id="enc-res"
                      value={encoder.resolution}
                      onChange={(e) => onUpdateEncoder({ resolution: e.target.value as EncoderConfig['resolution'] })}
                      className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D0F14] text-sm font-mono"
                    >
                      <option value="1920x1080">1920×1080 (1080p Full HD)</option>
                      <option value="1280x720">1280×720 (720p HD)</option>
                      <option value="3840x2160">3840×2160 (4K UHD)</option>
                      <option value="1080x1920">1080×1920 (9:16 Vertical)</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="enc-fps" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                      Frame Rate (FPS)
                    </label>
                    <select
                      id="enc-fps"
                      value={encoder.fps}
                      onChange={(e) => onUpdateEncoder({ fps: Number(e.target.value) as 30 | 60 })}
                      className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D0F14] text-sm font-mono"
                    >
                      <option value={60}>60 FPS (Smooth Motion)</option>
                      <option value={30}>30 FPS (Bandwidth Efficient)</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="enc-hw" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                      Hardware Acceleration
                    </label>
                    <select
                      id="enc-hw"
                      value={encoder.hardwareEncoder}
                      onChange={(e) =>
                        onUpdateEncoder({ hardwareEncoder: e.target.value as EncoderConfig['hardwareEncoder'] })
                      }
                      className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D0F14] text-sm"
                    >
                      <option value="auto">Auto-Detect Device GPU</option>
                      <option value="nvenc">NVIDIA NVENC (H.264/HEVC)</option>
                      <option value="videotoolbox">Apple VideoToolbox</option>
                      <option value="vaapi">Linux VA-API / Intel QSV</option>
                      <option value="mediacodec">Android MediaCodec</option>
                      <option value="x264">Software x264 (CPU Fallback)</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="enc-preset" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                      Encoding Preset
                    </label>
                    <select
                      id="enc-preset"
                      value={encoder.preset}
                      onChange={(e) => onUpdateEncoder({ preset: e.target.value as EncoderConfig['preset'] })}
                      className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D0F14] text-sm"
                    >
                      <option value="quality">Quality (P5 / Slow)</option>
                      <option value="balanced">Balanced (P3 / Medium)</option>
                      <option value="low-latency">Low Latency (Zero-B-Frames)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <label htmlFor="enc-vbitrate" className="font-medium text-slate-700 dark:text-slate-300">
                      Primary Video Bitrate (CBR)
                    </label>
                    <span className="font-mono tabular-nums text-violet-500 font-semibold">
                      {encoder.videoBitrateKbps} kbps
                    </span>
                  </div>
                  <input
                    id="enc-vbitrate"
                    type="range"
                    min={1500}
                    max={15000}
                    step={500}
                    value={encoder.videoBitrateKbps}
                    onChange={(e) => onUpdateEncoder({ videoBitrateKbps: Number(e.target.value) })}
                    className="w-full accent-violet-600"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="enc-abitrate" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                      Audio Bitrate (AAC-LC)
                    </label>
                    <select
                      id="enc-abitrate"
                      value={encoder.audioBitrateKbps}
                      onChange={(e) =>
                        onUpdateEncoder({ audioBitrateKbps: Number(e.target.value) as EncoderConfig['audioBitrateKbps'] })
                      }
                      className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D0F14] text-sm font-mono"
                    >
                      <option value={128}>128 kbps</option>
                      <option value={192}>192 kbps (Recommended)</option>
                      <option value={256}>256 kbps</option>
                      <option value={320}>320 kbps</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="enc-keyframe" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                      Keyframe Interval
                    </label>
                    <select
                      id="enc-keyframe"
                      value={encoder.keyframeIntervalSec}
                      onChange={(e) =>
                        onUpdateEncoder({ keyframeIntervalSec: Number(e.target.value) as 2 | 4 })
                      }
                      className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D0F14] text-sm font-mono"
                    >
                      <option value={2}>2 seconds (Platform Standard)</option>
                      <option value={4}>4 seconds</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Pipeline Reuse Graph */}
              <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161A25] p-6 space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Rust + FFmpeg Packet Reuse Plan
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Compatible targets share one encoded stream via zero-copy packet teeing; differing formats allocate an isolated branch.
                  </p>
                </div>

                <div className="space-y-3">
                  {pipelinePlan.branches.length === 0 ? (
                    <div className="p-4 rounded-xl bg-slate-100 dark:bg-[#0D0F14] text-xs text-slate-500">
                      Enable at least one destination in the Destinations tab to inspect the generated FFmpeg tee graph.
                    </div>
                  ) : (
                    pipelinePlan.branches.map((branch) => (
                      <div
                        key={branch.branchId}
                        className="p-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D0F14] space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-violet-600 dark:text-violet-400">
                            {branch.mode === 'shared-tee' ? 'Shared Packet Tee (1x Encode)' : 'Isolated Transcode Branch'}
                          </span>
                          <span className="text-xs font-mono tabular-nums text-slate-500">
                            {branch.resolution} · {branch.videoBitrateKbps} kbps
                          </span>
                        </div>
                        <div className="text-xs text-slate-700 dark:text-slate-300">
                          Targets: {branch.destinationLabels.join(', ')}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">Estimated Total Upstream</span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                    {(pipelinePlan.totalUploadKbps / 1000).toFixed(2)} Mbps
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'recordings' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    Local Recording History ({recordings.length} files)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Saved directly to {settings.recordingDirectory} · Zero cloud upload or remote indexing.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onStartStopRecording}
                  className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold flex items-center gap-2 transition-colors"
                >
                  {isRecording ? <Square className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5" />}
                  {isRecording ? 'Stop & Save Clip' : 'Start New Local Recording'}
                </button>
              </div>

              {selectedRecording && (
                <div className="rounded-xl border border-violet-500/40 bg-white dark:bg-[#161A25] p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        Local Playback Inspector: {selectedRecording.title}
                      </div>
                      <div className="text-xs font-mono text-slate-500">
                        {selectedRecording.localPath} · {selectedRecording.resolution} @ {selectedRecording.fps} FPS
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedRecording(null)}
                      className="text-xs text-violet-500 hover:underline"
                    >
                      Close Preview
                    </button>
                  </div>
                  <div className="h-44 rounded-xl bg-[#0D0F14] border border-white/10 flex flex-col items-center justify-center gap-2 text-center px-4">
                    <Play className="w-8 h-8 text-violet-400" />
                    <div className="text-xs text-slate-200 font-medium">
                      Local {selectedRecording.format} Demux Ready ({formatDuration(selectedRecording.durationSeconds)} · {selectedRecording.sizeMb} MB)
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {recordings.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161A25] p-8 text-center text-sm text-slate-500">
                    No local recordings yet. Click "Start New Local Recording" to capture your canvas stream.
                  </div>
                ) : (
                  recordings.map((rec) => (
                    <div
                      key={rec.id}
                      className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161A25] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {rec.title}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                          {rec.createdAt} · {formatDuration(rec.durationSeconds)} · {rec.sizeMb} MB · {rec.format} · {rec.resolution}
                        </div>
                        <div className="text-[11px] font-mono text-slate-400 truncate">
                          {rec.localPath}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setSelectedRecording(rec)}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium bg-violet-600/15 text-violet-600 dark:text-violet-300 hover:bg-violet-600 hover:text-white transition-colors flex items-center gap-1.5"
                        >
                          <Play className="w-3.5 h-3.5" /> Inspect
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteRecording(rec.id)}
                          aria-label={`Delete ${rec.title}`}
                          className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161A25] p-6 space-y-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                  <Shield className="w-4 h-4 text-violet-500" /> Privacy & Local Credential Vault
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="text-xs font-medium text-slate-900 dark:text-white">Appearance Theme</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Charcoal & Violet dark studio or optional daylight mode
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
                      }
                      className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-medium flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-white/5"
                    >
                      {settings.theme === 'dark' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
                      {settings.theme === 'dark' ? 'Dark Charcoal' : 'Light Mode'}
                    </button>
                  </div>

                  <label className="flex items-center justify-between gap-4 cursor-pointer">
                    <div>
                      <div className="text-xs font-medium text-slate-900 dark:text-white">Native OS Credential Vault</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Encrypt stream keys via Keychain / DPAPI / libsecret / Android Keystore
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.encryptVaultEnabled}
                      onChange={(e) => onUpdateSettings({ encryptVaultEnabled: e.target.checked })}
                      className="rounded border-slate-400 text-violet-600 focus:ring-violet-500"
                    />
                  </label>

                  <label className="flex items-center justify-between gap-4 cursor-pointer">
                    <div>
                      <div className="text-xs font-medium text-slate-900 dark:text-white">Redact Stream Keys in Diagnostics</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Never emit plaintext stream keys in FFmpeg or Rust logs
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.redactKeysInDiagnostics}
                      onChange={(e) => onUpdateSettings({ redactKeysInDiagnostics: e.target.checked })}
                      className="rounded border-slate-400 text-violet-600 focus:ring-violet-500"
                    />
                  </label>

                  <label className="flex items-center justify-between gap-4 cursor-pointer">
                    <div>
                      <div className="text-xs font-medium text-slate-900 dark:text-white">Disable Remote Telemetry</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Enforced by architecture: zero analytics, zero cloud account tracking
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.telemetryDisabled}
                      onChange={(e) => onUpdateSettings({ telemetryDisabled: e.target.checked })}
                      className="rounded border-slate-400 text-violet-600 focus:ring-violet-500"
                    />
                  </label>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161A25] p-6 space-y-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                  <FolderOpen className="w-4 h-4 text-violet-500" /> Local Storage & Network Preferences
                </div>

                <div className="space-y-4">
                  <div>
                    <label htmlFor="settings-rec-dir" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Local Recording Path (SQLite Indexed)
                    </label>
                    <input
                      id="settings-rec-dir"
                      type="text"
                      value={settings.recordingDirectory}
                      onChange={(e) => onUpdateSettings({ recordingDirectory: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D0F14] text-xs font-mono"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <label htmlFor="settings-quota" className="font-medium">Max Local Recording Cap</label>
                      <span className="font-mono tabular-nums text-violet-500">{settings.maxRecordingStorageGb} GB</span>
                    </div>
                    <input
                      id="settings-quota"
                      type="range"
                      min={10}
                      max={250}
                      step={10}
                      value={settings.maxRecordingStorageGb}
                      onChange={(e) => onUpdateSettings({ maxRecordingStorageGb: Number(e.target.value) })}
                      className="w-full accent-violet-600"
                    />
                  </div>

                  <label className="flex items-center justify-between gap-4 cursor-pointer">
                    <div>
                      <div className="text-xs font-medium text-slate-900 dark:text-white">Independent Auto-Reconnect</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Automatically recover dropped RTMP/RTMPS sockets every {settings.reconnectIntervalSec}s
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.autoReconnect}
                      onChange={(e) => onUpdateSettings({ autoReconnect: e.target.checked })}
                      className="rounded border-slate-400 text-violet-600 focus:ring-violet-500"
                    />
                  </label>

                  <label className="flex items-center justify-between gap-4 cursor-pointer">
                    <div>
                      <div className="text-xs font-medium text-slate-900 dark:text-white">TCP_NODELAY Low-Latency Socket</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Disable Nagle buffering for outbound Rust RTMP packet framing
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.lowLatencyTcpNoDelay}
                      onChange={(e) => onUpdateSettings({ lowLatencyTcpNoDelay: e.target.checked })}
                      className="rounded border-slate-400 text-violet-600 focus:ring-violet-500"
                    />
                  </label>

                  <div className="pt-2 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setClearedCacheNotice(true)}
                      className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-medium hover:bg-slate-100 dark:hover:bg-white/5"
                    >
                      Clear Local Shader & Buffer Cache
                    </button>
                    {clearedCacheNotice && (
                      <span className="text-xs text-emerald-500">Cache cleared locally</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'about' && (
            <div className="space-y-6">
              <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#161A25] p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <BrandMark size={56} />
                  <div>
                    <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white">
                      Hyei1MultiStream
                    </h3>
                    <p className="text-sm text-violet-600 dark:text-violet-400 font-medium">
                      One Stream. Every Platform. Your Device.
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Created & Published by Dannyhyei · Licensed under GPL-3.0-or-later
                    </p>
                  </div>
                </div>
                <div className="text-xs font-mono text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-[#0D0F14] px-4 py-3 rounded-xl border border-slate-200 dark:border-white/10">
                  Flutter UI · Rust Core · FFmpeg · GStreamer · SQLite · RTMP/RTMPS
                </div>
              </div>

              <BrandIdentityShowcase />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
