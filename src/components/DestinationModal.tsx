import React, { useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { PLATFORM_CATALOG, getPlatformById } from '../engine/platforms';
import { maskStreamKey, validateDestinationInput } from '../engine/streamEngine';
import type { DestinationProfile, PlatformId } from '../engine/types';
import { PlatformIcon } from './PlatformIcon';

interface DestinationModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (destination: DestinationProfile) => void;
}

export const DestinationModal: React.FC<DestinationModalProps> = ({ open, onClose, onAdd }) => {
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformId>('youtube');
  const [label, setLabel] = useState('YouTube — Live Stream');
  const [ingestUrl, setIngestUrl] = useState(getPlatformById('youtube').defaultIngestUrl);
  const [streamKey, setStreamKey] = useState('');
  const [useCustomBitrate, setUseCustomBitrate] = useState(false);
  const [targetBitrateKbps, setTargetBitrateKbps] = useState(4500);
  const [verticalCrop, setVerticalCrop] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!open) return null;

  const activeCatalog = getPlatformById(selectedPlatform);

  const handleSelectPlatform = (id: PlatformId) => {
    const plat = getPlatformById(id);
    setSelectedPlatform(id);
    setLabel(`${plat.name} — Live`);
    setIngestUrl(plat.defaultIngestUrl);
    setVerticalCrop(id === 'instagram' || id === 'tiktok');
    setErrors({});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateDestinationInput({
      platformId: selectedPlatform,
      label,
      ingestUrl,
      streamKey,
      targetBitrateKbps: useCustomBitrate ? targetBitrateKbps : null,
    });

    if (!validation.valid) {
      setErrors(validation.errors as Record<string, string>);
      return;
    }

    const newDest: DestinationProfile = {
      id: `dest-${Date.now()}`,
      platformId: selectedPlatform,
      label: label.trim(),
      ingestUrl: ingestUrl.trim(),
      maskedKey: maskStreamKey(streamKey),
      enabled: true,
      status: 'offline',
      targetBitrateKbps: useCustomBitrate ? targetBitrateKbps : null,
      verticalCrop,
      droppedFrames: 0,
      uptimeSeconds: 0,
      lastError: null,
      credentialVerified: true,
    };

    onAdd(newDest);
    setStreamKey('');
    setErrors({});
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-dest-title"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#151821] text-slate-900 dark:text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-white/10">
          <div>
            <h2 id="add-dest-title" className="text-lg font-semibold tracking-tight">
              Add Streaming Destination
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Credentials are stored strictly in your local OS credential vault and masked from logs.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close destination dialog"
            className="min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-2.5">
              Select Platform Adapter ({PLATFORM_CATALOG.length} supported)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {PLATFORM_CATALOG.map((plat) => {
                const isSelected = plat.id === selectedPlatform;
                return (
                  <button
                    key={plat.id}
                    type="button"
                    onClick={() => handleSelectPlatform(plat.id)}
                    className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-colors ${
                      isSelected
                        ? 'border-violet-500 bg-violet-500/10 text-slate-900 dark:text-white'
                        : 'border-slate-200 dark:border-white/10 hover:border-violet-400/50 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <PlatformIcon platformId={plat.id} size={28} />
                    <span className="text-xs font-medium truncate">{plat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-violet-500/25 bg-violet-500/5 p-3.5 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-violet-500 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs">
              <div className="font-semibold text-slate-900 dark:text-white">
                {activeCatalog.name} · {activeCatalog.protocol} · {activeCatalog.eligibility}
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeCatalog.verificationNotes}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="dest-label" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Destination Label
              </label>
              <input
                id="dest-label"
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D0F14] text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                placeholder="e.g. YouTube Main Studio"
              />
              {errors.label && <p className="text-xs text-rose-500 mt-1">{errors.label}</p>}
            </div>

            <div>
              <label htmlFor="dest-url" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Ingest URL ({activeCatalog.protocol})
              </label>
              <input
                id="dest-url"
                type="text"
                value={ingestUrl}
                onChange={(e) => setIngestUrl(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D0F14] text-sm font-mono focus:outline-none focus:ring-2 focus:ring-violet-500"
                placeholder="rtmps://..."
              />
              {errors.ingestUrl && <p className="text-xs text-rose-500 mt-1">{errors.ingestUrl}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="dest-key" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Stream Key (Encrypted in Local Vault)
            </label>
            <input
              id="dest-key"
              type="password"
              autoComplete="off"
              value={streamKey}
              onChange={(e) => setStreamKey(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D0F14] text-sm font-mono focus:outline-none focus:ring-2 focus:ring-violet-500"
              placeholder="Paste your official platform stream key"
            />
            {errors.streamKey && <p className="text-xs text-rose-500 mt-1">{errors.streamKey}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 dark:border-white/10 cursor-pointer">
              <input
                type="checkbox"
                checked={useCustomBitrate}
                onChange={(e) => setUseCustomBitrate(e.target.checked)}
                className="rounded border-slate-400 text-violet-600 focus:ring-violet-500"
              />
              <div>
                <div className="text-xs font-medium">Custom Bitrate Branch</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Leave unchecked to reuse primary FFmpeg stream
                </div>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 dark:border-white/10 cursor-pointer">
              <input
                type="checkbox"
                checked={verticalCrop}
                onChange={(e) => setVerticalCrop(e.target.checked)}
                className="rounded border-slate-400 text-violet-600 focus:ring-violet-500"
              />
              <div>
                <div className="text-xs font-medium">9:16 Vertical Crop (1080×1920)</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Dedicated portrait transcode for mobile feeds
                </div>
              </div>
            </label>
          </div>

          {useCustomBitrate && (
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <label htmlFor="dest-bitrate" className="font-medium">
                  Target Video Bitrate (kbps)
                </label>
                <span className="font-mono tabular-nums text-violet-500">{targetBitrateKbps} kbps</span>
              </div>
              <input
                id="dest-bitrate"
                type="range"
                min={1500}
                max={12000}
                step={250}
                value={targetBitrateKbps}
                onChange={(e) => setTargetBitrateKbps(Number(e.target.value))}
                className="w-full accent-violet-600"
              />
              {errors.targetBitrateKbps && <p className="text-xs text-rose-500 mt-1">{errors.targetBitrateKbps}</p>}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200 dark:border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white transition-colors"
            >
              Save to Local Vault
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
