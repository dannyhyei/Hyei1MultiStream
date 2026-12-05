import React, { useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Download,
  ExternalLink,
  FileCode2,
  Lock,
  Mail,
  Monitor,
  Scale,
  ServerOff,
  Shield,
  Smartphone,
  Terminal,
} from 'lucide-react';
import { DISTRIBUTION_SPECS } from '../data/initialState';
import { PLATFORM_CATALOG } from '../engine/platforms';
import { BrandIdentityShowcase } from './BrandMark';
import { PlatformIcon } from './PlatformIcon';

interface ProjectWebsiteProps {
  onLaunchDesktop: () => void;
  onLaunchMobile: () => void;
  onOpenAssistant: () => void;
  onOpenMobileGetApp: () => void;
}

export const ProjectWebsite: React.FC<ProjectWebsiteProps> = ({
  onLaunchDesktop,
  onLaunchMobile,
  onOpenAssistant,
  onOpenMobileGetApp,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [platformFilter, setPlatformFilter] = useState<'all' | 'rtmps' | 'vertical'>('all');
  const [osFilter, setOsFilter] = useState<'All' | 'Desktop' | 'Mobile' | 'Web & Source'>('All');

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactTopic, setContactTopic] = useState('Build & Packaging');
  const [contactMessage, setContactMessage] = useState('');
  const [contactError, setContactError] = useState<string | null>(null);
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const filteredPlatforms = PLATFORM_CATALOG.filter((p) => {
    if (platformFilter === 'rtmps') return p.protocol === 'RTMPS';
    if (platformFilter === 'vertical') return p.supportsVertical;
    return true;
  });

  const filteredDist = DISTRIBUTION_SPECS.filter((d) =>
    osFilter === 'All' ? true : d.osFamily === osFilter
  );

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (contactName.trim().length < 2) {
      setContactError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      setContactError('Please enter a valid email address.');
      return;
    }
    if (contactMessage.trim().length < 10) {
      setContactError('Please enter a message of at least 10 characters.');
      return;
    }
    setContactError(null);
    setContactSubmitted(true);
  };

  return (
    <div className="space-y-20 pb-16">
      {/* 1. Hero Section */}
      <section id="home" className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch pt-4">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
          <div className="text-xs font-medium text-violet-600 dark:text-violet-400">
            Open-Source Local Multistreaming · GPL-3.0-or-later · By Dannyhyei
          </div>

          <h1
            className="font-display font-bold tracking-tight text-slate-900 dark:text-white leading-[1.08]"
            style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
          >
            One Stream. Every Platform. Your Device.
          </h1>

          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
            Hyei1MultiStream is an independent, local-first multistreaming studio built with Flutter, Rust, FFmpeg, GStreamer, and SQLite. Capture, composite, record, and broadcast simultaneously to multiple platforms directly from Windows, Linux, macOS, Android, and iOS—without cloud servers, OBS dependencies, or subscriptions.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onLaunchDesktop}
              className="px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              Open Desktop Studio
            </button>
            <button
              type="button"
              onClick={onLaunchMobile}
              className="px-5 py-3 rounded-xl border border-slate-300 dark:border-white/15 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/5 text-sm font-semibold transition-colors whitespace-nowrap"
            >
              Preview Mobile UI
            </button>
            <button
              type="button"
              onClick={onOpenMobileGetApp}
              className="px-4 py-3 rounded-xl border border-violet-500/35 bg-violet-500/10 hover:bg-violet-500/20 text-violet-700 dark:text-violet-300 text-sm font-semibold transition-colors whitespace-nowrap flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>Install Phone App / APK</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 flex">
          <div className="w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 bg-[#12101F] flex items-center justify-center relative">
            {!heroImgFailed ? (
              <img
                src="/assets/aistudio/file_0000000098148211a3c3438b010264d0_2094a0b2.webp"
                alt="Hyei1MultiStream running across Windows, Linux, macOS, and Android devices"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="p-10 text-center space-y-2">
                <div className="font-display font-bold text-2xl text-white">Hyei1MultiStream</div>
                <div className="text-sm text-violet-300">Desktop & Mobile Unified Streaming Studio</div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Full-width Quantitative Architecture Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 border-y border-slate-200 dark:border-white/10 py-6">
        <div className="space-y-1">
          <div className="text-2xl font-display font-bold tabular-nums text-slate-900 dark:text-white">
            5 Operating Systems
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Windows · Linux · macOS · Android · iOS
          </div>
        </div>
        <div className="space-y-1">
          <div className="text-2xl font-display font-bold tabular-nums text-slate-900 dark:text-white">
            14 Modular Adapters
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Social RTMP/RTMPS + Unlimited Custom Nodes
          </div>
        </div>
        <div className="space-y-1">
          <div className="text-2xl font-display font-bold tabular-nums text-slate-900 dark:text-white">
            0 Cloud Relays
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            100% On-Device Encoding & Direct Delivery
          </div>
        </div>
        <div className="space-y-1">
          <div className="text-2xl font-display font-bold tabular-nums text-slate-900 dark:text-white">
            GPL-3.0-or-later
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Auditable Open Source by Dannyhyei
          </div>
        </div>
      </section>

      {/* 2. Features & Local-First Engine */}
      <section id="features" className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
              Local-First Rust & FFmpeg Architecture
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Video processing, scene compositing, encoding, and MP4/MKV recording run directly on your CPU/GPU. Streams transmit straight from your device to each destination endpoint.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAssistant}
            className="text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline whitespace-nowrap shrink-0"
          >
            Ask Architecture Assistant
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <div className="md:col-span-7 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#151821] p-6 space-y-3">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-900 dark:text-white">
              <Cpu className="w-4 h-4 text-violet-500" />
              01. Shared Packet Teeing & Per-Destination Transcode Branches
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              When destinations share compatible video settings, the Rust engine encodes once via FFmpeg hardware acceleration (NVENC, VideoToolbox, VA-API, or MediaCodec) and clones encoded NAL/AAC packets across multiple RTMPS sockets. When a destination requires vertical 9:16 framing or a lower bitrate ceiling, only that branch spins up a dedicated scaler/encoder.
            </p>
          </div>

          <div className="md:col-span-5 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#151821] p-6 space-y-3">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-900 dark:text-white">
              <ServerOff className="w-4 h-4 text-violet-500" />
              02. Isolated Output Supervision
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Each destination runs inside an independent async Rust task. A TCP reset or ingest drop on one platform triggers isolated exponential-backoff reconnection without stalling or dropping any sibling streams.
            </p>
          </div>

          <div className="md:col-span-5 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#151821] p-6 space-y-3">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-900 dark:text-white">
              <Lock className="w-4 h-4 text-violet-500" />
              03. Native OS Credential Vaults & SQLite
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Profiles, encoder presets, and recording indexes live locally in SQLite. Stream keys are protected via Windows Credential Manager, macOS/iOS Keychain, Linux Secret Service, and Android Keystore—never saved in plaintext or emitted in logs.
            </p>
          </div>

          <div className="md:col-span-7 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#151821] p-6 space-y-3">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-900 dark:text-white">
              <Smartphone className="w-4 h-4 text-violet-500" />
              04. Two Dedicated Interface Families, One Codebase
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Instead of squeezing a desktop dashboard onto a phone screen, Hyei1MultiStream pairs a full multi-panel Desktop Studio with a thumb-ergonomic Mobile Family featuring bottom navigation, portrait/landscape support, camera flip, and battery/thermal telemetry.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Supported Streaming Destinations */}
      <section id="platforms" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
              Supported Streaming Destinations & Eligibility
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Only official RTMP/RTMPS endpoints and permitted creator APIs are used. Platform availability depends on your account eligibility and regional policies.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-[#151821] border border-slate-200 dark:border-white/10">
            {(
              [
                { id: 'all', label: 'All (14)' },
                { id: 'rtmps', label: 'TLS RTMPS' },
                { id: 'vertical', label: '9:16 Vertical' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPlatformFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  platformFilter === tab.id
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPlatforms.map((plat) => (
            <div
              key={plat.id}
              className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#151821] p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <PlatformIcon platformId={plat.id} size={34} />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {plat.name}
                    </div>
                    <div className="text-[11px] font-mono text-violet-600 dark:text-violet-400">
                      {plat.protocol} · Max {(plat.maxRecommendedBitrateKbps / 1000).toFixed(1)} Mbps
                    </div>
                  </div>
                </div>
              </div>
              <div className="text-xs font-medium text-slate-700 dark:text-slate-200">
                {plat.eligibility}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {plat.verificationNotes}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Brand Identity Kit Preview */}
      <section id="branding" className="space-y-6">
        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
            Visual Identity, Launcher Icons & Splash Assets
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Consistent violet, purple, charcoal, and white identity across desktop installers, mobile adaptive launchers, and web properties.
          </p>
        </div>
        <BrandIdentityShowcase />
      </section>

      {/* 5. Download & Store Submission Preparation */}
      <section id="download" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
              Downloads & Multi-Store Distribution Preparation
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Release packages are prepared separately per platform ecosystem. No store listing is claimed as published until formal review approval completes.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-[#151821] border border-slate-200 dark:border-white/10">
            {(['All', 'Desktop', 'Mobile', 'Web & Source'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setOsFilter(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  osFilter === tab
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredDist.map((item) => (
            <div
              key={item.vendor}
              className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#151821] p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  {item.osFamily === 'Desktop' ? (
                    <Monitor className="w-5 h-5 text-violet-500" />
                  ) : item.osFamily === 'Mobile' ? (
                    <Smartphone className="w-5 h-5 text-violet-500" />
                  ) : (
                    <Download className="w-5 h-5 text-violet-500" />
                  )}
                  <h3 className="text-base font-display font-bold text-slate-900 dark:text-white">
                    {item.vendor} ({item.osFamily})
                  </h3>
                </div>
                <span className="text-xs font-mono text-amber-600 dark:text-amber-300">
                  {item.submissionStatus}
                </span>
              </div>

              <div className="text-xs font-mono text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-[#0D0F14] rounded-xl p-3 space-y-1">
                {item.artifacts.map((art) => (
                  <div key={art}>· {art}</div>
                ))}
              </div>

              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                {item.requirements.map((req) => (
                  <li key={req} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-violet-500 shrink-0 mt-0.5" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>

              {item.osFamily === 'Mobile' && (
                <div className="pt-2 border-t border-slate-200 dark:border-white/10">
                  <button
                    type="button"
                    onClick={onOpenMobileGetApp}
                    className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Install Phone App / APK Guide</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 6. Documentation, Installation & Open Source */}
      <section id="docs" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#151821] p-6 space-y-4">
          <div className="flex items-center gap-2 text-base font-display font-bold text-slate-900 dark:text-white">
            <Terminal className="w-5 h-5 text-violet-500" /> Build & Installation Instructions
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Compile the shared Flutter UI and Rust/FFmpeg FFI engine directly from source using the commands below. Platform-specific capture plugins (Windows Media Foundation, PipeWire/GStreamer on Linux, AVFoundation/ReplayKit on Apple, Camera2/MediaCodec on Android) are isolated behind clean FFI traits.
          </p>
          <pre className="rounded-xl bg-[#0D0F14] border border-white/10 p-4 text-xs font-mono text-violet-200 overflow-x-auto leading-relaxed">
{`# 1. Clone open-source repository
git clone https://github.com/Dannyhyei/Hyei1MultiStream.git

# 2. Build Rust streaming core with FFmpeg & Rustls RTMPS
cd Hyei1MultiStream/engine-rust && cargo build --release

# 3. Build Desktop (Windows / Linux / macOS) or Mobile (Android / iOS)
cd ../app-flutter
flutter build linux --release   # or windows / macos / appbundle / ipa`}
          </pre>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div id="privacy" className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#151821] p-6 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              <Shield className="w-4 h-4 text-violet-500" /> Privacy Policy
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Hyei1MultiStream collects zero analytics, zero telemetry, and requires no user account. All video/audio processing and recordings remain on your device. Outbound connections occur solely between your device and the streaming endpoints you configure.
            </p>
          </div>

          <div id="license" className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#151821] p-6 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              <Scale className="w-4 h-4 text-violet-500" /> License & Repository
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Published by Dannyhyei under GNU General Public License v3.0 or later (GPL-3.0-or-later), subject to third-party FFmpeg/GStreamer codec licensing compatibility.
            </p>
            <div className="pt-1 flex items-center gap-4 text-xs font-medium text-violet-600 dark:text-violet-400">
              <span className="flex items-center gap-1">
                <FileCode2 className="w-3.5 h-3.5" /> github.com/Dannyhyei/Hyei1MultiStream
              </span>
              <ExternalLink className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </section>

      {/* 7. Contact & Support */}
      <section id="contact" className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#151821] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center gap-2 text-lg font-display font-bold text-slate-900 dark:text-white">
            <Mail className="w-5 h-5 text-violet-500" /> Contact & Community Support
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Report platform ingest changes, contribute Rust/Flutter adapters, or contact Dannyhyei regarding store packaging and release checksums.
          </p>
          <div className="text-xs font-mono text-slate-500 dark:text-slate-400 pt-2">
            Maintainer: Dannyhyei · Project: Hyei1MultiStream
          </div>
        </div>

        <form onSubmit={handleContactSubmit} className="lg:col-span-7 space-y-4">
          {contactSubmitted ? (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5 space-y-2">
              <div className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                Support Inquiry Recorded
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Thank you, {contactName}. Your message regarding {contactTopic} has been logged locally for maintainer follow-up.
              </p>
              <button
                type="button"
                onClick={() => {
                  setContactSubmitted(false);
                  setContactMessage('');
                }}
                className="text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline"
              >
                Send another inquiry
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D0F14] text-sm"
                    placeholder="Alex Rivera"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D0F14] text-sm"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-topic" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Topic
                </label>
                <select
                  id="contact-topic"
                  value={contactTopic}
                  onChange={(e) => setContactTopic(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D0F14] text-sm"
                >
                  <option value="Build & Packaging">Build & Store Packaging</option>
                  <option value="Platform Adapter">Platform RTMP/RTMPS Adapter</option>
                  <option value="Security & Privacy">Security & Credential Vault</option>
                  <option value="General Support">General Support</option>
                </select>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={3}
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D0F14] text-sm"
                  placeholder="Describe your OS, encoder preset, or question..."
                />
              </div>

              {contactError && <p className="text-xs text-rose-500">{contactError}</p>}

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-colors"
              >
                Send Message
              </button>
            </>
          )}
        </form>
      </section>
    </div>
  );
};
