import React, { useEffect, useState } from 'react';
import { Monitor, Moon, Smartphone, Sun, Globe } from 'lucide-react';
import {
  INITIAL_AUDIO_CHANNELS,
  INITIAL_DESTINATIONS,
  INITIAL_ENCODER,
  INITIAL_RECORDINGS,
  INITIAL_SCENES,
  INITIAL_SETTINGS,
} from './data/initialState';
import { simulateDestinationFault, stopSingleDestination } from './engine/streamEngine';
import type {
  AudioChannel,
  DestinationProfile,
  EncoderConfig,
  LocalSecuritySettings,
  RecordingEntry,
} from './engine/types';
import { BrandMark } from './components/BrandMark';
import { DesktopStudio, type DesktopTab } from './components/DesktopStudio';
import { DestinationModal } from './components/DestinationModal';
import { GeminiAssistantDrawer } from './components/GeminiAssistantDrawer';
import { MobileStudio, type MobileTab } from './components/MobileStudio';
import { MobileGetAppModal } from './components/MobileGetAppModal';
import { ProjectWebsite } from './components/ProjectWebsite';
import { useOnlineStatus, usePWAInstall } from './hooks/usePWAInstall';

type WorkspaceMode = 'website' | 'desktop' | 'mobile';

const STORAGE_KEY = 'hyei1_multistream_local_v1';

interface PersistedState {
  destinations: DestinationProfile[];
  encoder: EncoderConfig;
  recordings: RecordingEntry[];
  settings: LocalSecuritySettings;
}

function loadLocalState(): PersistedState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (!Array.isArray(parsed.destinations) || !parsed.encoder || !parsed.settings) {
      return null;
    }
    return {
      destinations: parsed.destinations,
      encoder: parsed.encoder,
      recordings: Array.isArray(parsed.recordings) ? parsed.recordings : INITIAL_RECORDINGS,
      settings: parsed.settings,
    };
  } catch {
    return null;
  }
}

export default function App() {
  const initialStored = typeof window !== 'undefined' ? loadLocalState() : null;

  const [workspace, setWorkspace] = useState<WorkspaceMode>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1' || params.get('autostart') === 'desktop') return 'desktop';
      if (params.get('autostart') === 'mobile') return 'mobile';
    }
    return 'website';
  });

  const [desktopTab, setDesktopTab] = useState<DesktopTab>('studio');
  const [mobileTab, setMobileTab] = useState<MobileTab>('home');

  const [destinations, setDestinations] = useState<DestinationProfile[]>(
    () => initialStored?.destinations ?? INITIAL_DESTINATIONS
  );
  const [encoder, setEncoder] = useState<EncoderConfig>(
    () => initialStored?.encoder ?? INITIAL_ENCODER
  );
  const [recordings, setRecordings] = useState<RecordingEntry[]>(
    () => initialStored?.recordings ?? INITIAL_RECORDINGS
  );
  const [settings, setSettings] = useState<LocalSecuritySettings>(
    () => initialStored?.settings ?? INITIAL_SETTINGS
  );

  const [scenes] = useState(INITIAL_SCENES);
  const [activeSceneId, setActiveSceneId] = useState(INITIAL_SCENES[0].id);
  const [audioChannels, setAudioChannels] = useState<AudioChannel[]>(INITIAL_AUDIO_CHANNELS);

  const [isStreaming, setIsStreaming] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [streamElapsedSec, setStreamElapsedSec] = useState(0);
  const [recElapsedSec, setRecElapsedSec] = useState(0);

  const [cameraSource, setCameraSource] = useState('Studio Virtual Camera (1080p)');
  const [screenSource, setScreenSource] = useState('Display 1 (2560×1440)');
  const [liveMediaStream, setLiveMediaStream] = useState<MediaStream | null>(null);
  const [mediaSourceError, setMediaSourceError] = useState<string | null>(null);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [mobileGetAppOpen, setMobileGetAppOpen] = useState(false);

  const { isInstalled: isPWAInstalled } = usePWAInstall();
  const isOnline = useOnlineStatus();

  // Sync Tailwind .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Persist local SQLite-equivalent studio state
  useEffect(() => {
    try {
      const payload: PersistedState = {
        destinations,
        encoder,
        recordings,
        settings,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [destinations, encoder, recordings, settings]);

  // Broadcast & recording timer + auto-reconnect tick
  useEffect(() => {
    if (!isStreaming && !isRecording) return;
    const timer = window.setInterval(() => {
      if (isStreaming) {
        setStreamElapsedSec((s) => s + 1);
        setDestinations((prev) =>
          prev.map((d) => {
            if (d.status === 'reconnecting' && settings.autoReconnect) {
              return { ...d, status: 'live', lastError: null, uptimeSeconds: d.uptimeSeconds + 1 };
            }
            if (d.status === 'live') {
              return { ...d, uptimeSeconds: d.uptimeSeconds + 1 };
            }
            return d;
          })
        );
      }
      if (isRecording) {
        setRecElapsedSec((r) => r + 1);
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRecording, isStreaming, settings.autoReconnect]);

  // Cleanup MediaStream on unmount
  useEffect(() => {
    return () => {
      liveMediaStream?.getTracks().forEach((t) => t.stop());
    };
  }, [liveMediaStream]);

  const handleStartStopStream = () => {
    if (isStreaming) {
      setIsStreaming(false);
      setStreamElapsedSec(0);
      setDestinations((prev) =>
        prev.map((d) => ({ ...d, status: 'offline', uptimeSeconds: 0, lastError: null }))
      );
    } else {
      setIsStreaming(true);
      setStreamElapsedSec(0);
      setDestinations((prev) =>
        prev.map((d) =>
          d.enabled
            ? { ...d, status: 'live', uptimeSeconds: 0, lastError: null }
            : d
        )
      );
    }
  };

  const handleStartStopRecording = () => {
    if (isRecording) {
      const duration = Math.max(recElapsedSec, 4);
      const estSizeMb = Math.max(2, Math.round((duration * encoder.videoBitrateKbps) / 8000));
      const newEntry: RecordingEntry = {
        id: `rec-${Date.now()}`,
        title: `Local Session (${scenes.find((s) => s.id === activeSceneId)?.name ?? 'Studio'})`,
        createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        durationSeconds: duration,
        sizeMb: estSizeMb,
        format: 'MKV',
        resolution: encoder.resolution,
        fps: encoder.fps,
        localPath: `${settings.recordingDirectory}/session_${Date.now()}.mkv`,
      };
      setRecordings((prev) => [newEntry, ...prev]);
      setIsRecording(false);
      setRecElapsedSec(0);
    } else {
      setIsRecording(true);
      setRecElapsedSec(0);
    }
  };

  const handleRequestBrowserCamera = async () => {
    setMediaSourceError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setMediaSourceError('Browser camera API unavailable; using local studio canvas compositor.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      liveMediaStream?.getTracks().forEach((t) => t.stop());
      setLiveMediaStream(stream);
    } catch {
      setMediaSourceError('Camera permission denied or no webcam attached; simulated studio feed remains active.');
    }
  };

  const handleRequestBrowserScreen = async () => {
    setMediaSourceError(null);
    if (!navigator.mediaDevices?.getDisplayMedia) {
      setMediaSourceError('Screen capture unavailable in this browser context; simulated display layer active.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
      liveMediaStream?.getTracks().forEach((t) => t.stop());
      setLiveMediaStream(stream);
    } catch {
      setMediaSourceError('Screen capture cancelled; simulated display layer remains active.');
    }
  };

  const handleReleaseMediaCapture = () => {
    liveMediaStream?.getTracks().forEach((t) => t.stop());
    setLiveMediaStream(null);
    setMediaSourceError(null);
  };

  const handleNavSection = (mode: WorkspaceMode, sectionId?: string) => {
    setWorkspace(mode);
    if (mode === 'website' && sectionId) {
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#0D0F14] dark:text-slate-100">
      {/* Top Bar Contract: Zone 1 (Wordmark) — Zone 2 (5 concise links) — Zone 3 (1 Primary CTA) */}
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-white/10 bg-white/90 dark:bg-[#0D0F14]/90 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavSection('website', 'home');
            }}
            className="flex items-center gap-2 text-base sm:text-lg font-display font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            <BrandMark size={26} />
            <span>Hyei1MultiStream</span>
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a
              href="#features"
              onClick={(e) => {
                e.preventDefault();
                handleNavSection('website', 'features');
              }}
              className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <a
              href="#platforms"
              onClick={(e) => {
                e.preventDefault();
                handleNavSection('website', 'platforms');
              }}
              className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors whitespace-nowrap shrink-0"
            >
              Platforms
            </a>
            <a
              href="#download"
              onClick={(e) => {
                e.preventDefault();
                handleNavSection('website', 'download');
              }}
              className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors whitespace-nowrap shrink-0"
            >
              Download
            </a>
            <a
              href="#desktop-studio"
              onClick={(e) => {
                e.preventDefault();
                setWorkspace('desktop');
              }}
              className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors whitespace-nowrap shrink-0"
            >
              Desktop
            </a>
            <a
              href="#mobile-studio"
              onClick={(e) => {
                e.preventDefault();
                setWorkspace('mobile');
              }}
              className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors whitespace-nowrap shrink-0"
            >
              Mobile
            </a>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setAssistantOpen(true)}
              className="px-3.5 sm:px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Ask Broadcast AI
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Family Switcher & Theme Toolbar (Below Header) */}
      <div className="border-b border-slate-200 dark:border-white/5 bg-slate-100/70 dark:bg-[#12151E]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#0D0F14] border border-slate-200 dark:border-white/10 max-w-full">
            <button
              type="button"
              onClick={() => setWorkspace('website')}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                workspace === 'website'
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Globe className="w-3.5 h-3.5 hidden sm:inline" />
              <span>Website</span>
            </button>
            <button
              type="button"
              onClick={() => setWorkspace('desktop')}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                workspace === 'desktop'
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Monitor className="w-3.5 h-3.5 hidden sm:inline" />
              <span>Desktop Studio</span>
            </button>
            <button
              type="button"
              onClick={() => setWorkspace('mobile')}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                workspace === 'mobile'
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 hidden sm:inline" />
              <span>Mobile App</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              setSettings((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }))
            }
            aria-label={`Switch to ${settings.theme === 'dark' ? 'light' : 'dark'} theme`}
            className="px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D0F14] text-[11px] sm:text-xs font-medium flex items-center gap-1.5 text-slate-700 dark:text-slate-200 hover:border-violet-500/50 transition-colors whitespace-nowrap shrink-0"
          >
            {settings.theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{settings.theme === 'dark' ? 'Light Theme' : 'Dark Theme'}</span>
            <span className="sm:hidden">{settings.theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
        </div>
      </div>

      {!isOnline && (
        <div
          role="status"
          className="border-b border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-200 px-4 py-2 text-center text-xs font-medium"
        >
          Offline mode — Cached studio views and local SQLite/storage settings remain accessible on your device.
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6">
        {workspace === 'website' && (
          <ProjectWebsite
            onLaunchDesktop={() => setWorkspace('desktop')}
            onLaunchMobile={() => setWorkspace('mobile')}
            onOpenAssistant={() => setAssistantOpen(true)}
            onOpenMobileGetApp={() => setMobileGetAppOpen(true)}
          />
        )}

        {workspace === 'desktop' && (
          <DesktopStudio
            activeTab={desktopTab}
            onTabChange={setDesktopTab}
            isStreaming={isStreaming}
            isRecording={isRecording}
            streamElapsedSec={streamElapsedSec}
            recElapsedSec={recElapsedSec}
            destinations={destinations}
            encoder={encoder}
            scenes={scenes}
            activeSceneId={activeSceneId}
            audioChannels={audioChannels}
            recordings={recordings}
            settings={settings}
            cameraSource={cameraSource}
            screenSource={screenSource}
            liveMediaStream={liveMediaStream}
            mediaSourceError={mediaSourceError}
            onStartStopStream={handleStartStopStream}
            onStartStopRecording={handleStartStopRecording}
            onToggleDestinationEnabled={(id) =>
              setDestinations((prev) =>
                prev.map((d) => (d.id === id ? { ...d, enabled: !d.enabled } : d))
              )
            }
            onStopSingleDestination={(id) =>
              setDestinations((prev) => stopSingleDestination(prev, id))
            }
            onStartSingleDestination={(id) => {
              setIsStreaming(true);
              setDestinations((prev) =>
                prev.map((d) =>
                  d.id === id ? { ...d, enabled: true, status: 'live', lastError: null } : d
                )
              );
            }}
            onSimulateFault={(id) =>
              setDestinations((prev) => simulateDestinationFault(prev, id))
            }
            onRemoveDestination={(id) =>
              setDestinations((prev) => prev.filter((d) => d.id !== id))
            }
            onOpenAddDestination={() => setAddModalOpen(true)}
            onUpdateDestinationBitrate={(id, bitrate) =>
              setDestinations((prev) =>
                prev.map((d) => (d.id === id ? { ...d, targetBitrateKbps: bitrate } : d))
              )
            }
            onUpdateEncoder={(patch) => setEncoder((prev) => ({ ...prev, ...patch }))}
            onSelectScene={setActiveSceneId}
            onUpdateAudioChannel={(id, patch) =>
              setAudioChannels((prev) =>
                prev.map((ch) => (ch.id === id ? { ...ch, ...patch } : ch))
              )
            }
            onDeleteRecording={(id) =>
              setRecordings((prev) => prev.filter((r) => r.id !== id))
            }
            onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
            onChangeCameraSource={setCameraSource}
            onChangeScreenSource={setScreenSource}
            onRequestBrowserCamera={() => void handleRequestBrowserCamera()}
            onRequestBrowserScreen={() => void handleRequestBrowserScreen()}
            onReleaseMediaCapture={handleReleaseMediaCapture}
          />
        )}

        {workspace === 'mobile' && (
          <MobileStudio
            activeTab={mobileTab}
            onTabChange={setMobileTab}
            isStreaming={isStreaming}
            isRecording={isRecording}
            streamElapsedSec={streamElapsedSec}
            destinations={destinations}
            encoder={encoder}
            scenes={scenes}
            activeSceneId={activeSceneId}
            audioChannels={audioChannels}
            recordings={recordings}
            settings={settings}
            liveMediaStream={liveMediaStream}
            onStartStopStream={handleStartStopStream}
            onStartStopRecording={handleStartStopRecording}
            onToggleDestinationEnabled={(id) =>
              setDestinations((prev) =>
                prev.map((d) => (d.id === id ? { ...d, enabled: !d.enabled } : d))
              )
            }
            onStartSingleDestination={(id) => {
              setIsStreaming(true);
              setDestinations((prev) =>
                prev.map((d) =>
                  d.id === id ? { ...d, enabled: true, status: 'live', lastError: null } : d
                )
              );
            }}
            onStopSingleDestination={(id) =>
              setDestinations((prev) => stopSingleDestination(prev, id))
            }
            onOpenAddDestination={() => setAddModalOpen(true)}
            onUpdateEncoder={(patch) => setEncoder((prev) => ({ ...prev, ...patch }))}
            onUpdateAudioChannel={(id, patch) =>
              setAudioChannels((prev) =>
                prev.map((ch) => (ch.id === id ? { ...ch, ...patch } : ch))
              )
            }
            onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
            onOpenMobileGetApp={() => setMobileGetAppOpen(true)}
            isPWAInstalled={isPWAInstalled}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D0F14]">
        <div className="max-w-[1440px] mx-auto px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div>
            Hyei1MultiStream · Built by Dannyhyei · GPL-3.0-or-later · Local-First Multistreaming
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href="#privacy"
              onClick={(e) => {
                e.preventDefault();
                handleNavSection('website', 'privacy');
              }}
              className="hover:text-slate-900 dark:hover:text-white"
            >
              Privacy Policy
            </a>
            <a
              href="#license"
              onClick={(e) => {
                e.preventDefault();
                handleNavSection('website', 'license');
              }}
              className="hover:text-slate-900 dark:hover:text-white"
            >
              License
            </a>
            <a
              href="#docs"
              onClick={(e) => {
                e.preventDefault();
                handleNavSection('website', 'docs');
              }}
              className="hover:text-slate-900 dark:hover:text-white"
            >
              Build Docs
            </a>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                handleNavSection('website', 'contact');
              }}
              className="hover:text-slate-900 dark:hover:text-white"
            >
              Support
            </a>
          </div>
        </div>
      </footer>

      <DestinationModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onAdd={(newDest) => setDestinations((prev) => [...prev, newDest])}
      />

      <GeminiAssistantDrawer
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
      />

      <MobileGetAppModal
        open={mobileGetAppOpen}
        onClose={() => setMobileGetAppOpen(false)}
      />
    </div>
  );
}
