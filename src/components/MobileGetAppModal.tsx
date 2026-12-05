import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  ShieldAlert,
  Smartphone,
  X,
} from 'lucide-react';
import { buildAndroidApkScript, getMobileLaunchUrl } from '../engine/mobileDistribution';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface MobileGetAppModalProps {
  open: boolean;
  onClose: () => void;
}

export const MobileGetAppModal: React.FC<MobileGetAppModalProps> = ({ open, onClose }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [copied, setCopied] = useState(false);
  const [scriptDownloaded, setScriptDownloaded] = useState(false);

  const mobileUrl = getMobileLaunchUrl(
    typeof window !== 'undefined' ? window.location.origin : ''
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(mobileUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard fallback if blocked in embedded frame
      setCopied(false);
    }
  };

  const handleDownloadApkScript = () => {
    const content = buildAndroidApkScript();
    const blob = new Blob([content], { type: 'text/x-shellscript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'build-hyei1multistream-apk.sh';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setScriptDownloaded(true);
    window.setTimeout(() => setScriptDownloaded(false), 3000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobile-get-app-title"
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#13161E] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <Smartphone className="w-5 h-5 text-violet-500" />
            <h2
              id="mobile-get-app-title"
              className="text-lg font-display font-bold text-slate-900 dark:text-white"
            >
              Get Hyei1MultiStream on Your Phone
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close mobile download modal"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Option 1: Real Installable Mobile Web App (PWA) */}
          <div className="rounded-xl border border-violet-500/30 bg-violet-500/5 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-display font-bold text-slate-900 dark:text-white">
                1. Install on Your Phone Now (Standalone PWA)
              </div>
              <span className="text-xs font-mono text-violet-600 dark:text-violet-300">
                Android · realme · iPhone
              </span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Install the touch-optimized Hyei1MultiStream mobile app directly onto your phone home screen with offline caching and standalone full-screen mode—no app store required.
            </p>

            {/* Copyable Mobile Launch URL */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Direct Mobile Launch Link
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  readOnly
                  value={mobileUrl}
                  aria-label="Mobile app launch URL"
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#0D0F14] text-xs font-mono text-slate-700 dark:text-slate-200 select-all"
                />
                <button
                  type="button"
                  onClick={() => void handleCopyUrl()}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#0D0F14] hover:border-violet-500/50 text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Copied Link</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-violet-500" />
                      <span>Copy Phone Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Live Browser Install Status / CTA */}
            <div className="flex flex-wrap items-center gap-3">
              {isInstalled ? (
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <Check className="w-4 h-4" />
                  <span>Already installed on this device</span>
                </div>
              ) : isInstallable ? (
                <button
                  type="button"
                  onClick={() => void install()}
                  className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Install App on Device</span>
                </button>
              ) : (
                <a
                  href="/?autostart=mobile"
                  className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Open Mobile App View</span>
                </a>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs text-slate-600 dark:text-slate-300">
              <div className="rounded-lg border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0D0F14]/70 p-3 space-y-1">
                <div className="font-semibold text-slate-900 dark:text-white">
                  Android / realme Browser
                </div>
                <p className="text-[11px] leading-relaxed">
                  Open the link in Chrome or realme Browser, tap menu (⋮), then choose{' '}
                  <span className="font-semibold">Install app</span> or{' '}
                  <span className="font-semibold">Add to Home screen</span>.
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0D0F14]/70 p-3 space-y-1">
                <div className="font-semibold text-slate-900 dark:text-white">
                  iPhone / iPad Safari{isIOS ? ' (Current Device)' : ''}
                </div>
                <p className="text-[11px] leading-relaxed">
                  Open the link in Safari, tap <span className="font-semibold">Share</span>, then tap{' '}
                  <span className="font-semibold">Add to Home Screen</span>.
                </p>
              </div>
            </div>
          </div>

          {/* Option 2: Honest Native Android .apk Status & Local Build Script */}
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D0F14] p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-display font-bold text-slate-900 dark:text-white">
                <FileCode2 className="w-4 h-4 text-violet-500" />
                <span>2. Native Android .apk (Flutter + Rust FFI)</span>
              </div>
              <span className="text-[11px] font-mono text-amber-600 dark:text-amber-300">
                Pre-Store Release Prep
              </span>
            </div>

            <div className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <p>
                A compiled <code className="font-mono text-violet-500">hyei1multistream-arm64-v8a.apk</code> binary cannot be compiled inside this browser sandbox, and Google Play / realme App Market submissions are not live yet. You can download our reproducible build script below to compile the native APK locally with Flutter & Rust NDK.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleDownloadApkScript}
                className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#151821] hover:border-violet-500/50 text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
              >
                <Download className="w-4 h-4 text-violet-500" />
                <span>Download APK Build Script (.sh)</span>
              </button>
              {scriptDownloaded && (
                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  build-hyei1multistream-apk.sh downloaded
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
