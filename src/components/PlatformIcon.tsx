import React, { useState } from 'react';
import { Globe, Lock, Radio } from 'lucide-react';
import { getPlatformById } from '../engine/platforms';
import type { PlatformId } from '../engine/types';

interface PlatformIconProps {
  platformId: PlatformId;
  size?: number;
  className?: string;
}

export const PlatformIcon: React.FC<PlatformIconProps> = ({
  platformId,
  size = 32,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const platform = getPlatformById(platformId);

  if (platform.iconPath && !imgFailed) {
    return (
      <img
        src={platform.iconPath}
        alt={`${platform.name} icon`}
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        style={{ width: size, height: size }}
        className={`rounded-lg object-cover shrink-0 bg-slate-900 ${className}`}
      />
    );
  }

  if (platformId === 'custom-rtmps') {
    return (
      <span
        style={{ width: size, height: size }}
        className={`rounded-lg bg-violet-600/20 border border-violet-500/40 text-violet-400 flex items-center justify-center shrink-0 ${className}`}
        aria-hidden="true"
      >
        <Lock style={{ width: size * 0.52, height: size * 0.52 }} />
      </span>
    );
  }

  if (platformId === 'custom-rtmp') {
    return (
      <span
        style={{ width: size, height: size }}
        className={`rounded-lg bg-slate-700/40 border border-slate-500/30 text-slate-200 flex items-center justify-center shrink-0 ${className}`}
        aria-hidden="true"
      >
        <Radio style={{ width: size * 0.52, height: size * 0.52 }} />
      </span>
    );
  }

  if (platformId === 'dailymotion') {
    return (
      <span
        style={{ width: size, height: size }}
        className={`rounded-lg bg-[#0066DC]/20 border border-[#0066DC]/40 text-[#3B82F6] flex items-center justify-center shrink-0 ${className}`}
        aria-hidden="true"
      >
        <Globe style={{ width: size * 0.52, height: size * 0.52 }} />
      </span>
    );
  }

  return (
    <span
      style={{
        width: size,
        height: size,
        backgroundColor: `${platform.accentHex}22`,
        borderColor: `${platform.accentHex}55`,
        color: platform.accentHex,
      }}
      className={`rounded-lg border font-display font-bold text-xs flex items-center justify-center shrink-0 select-none ${className}`}
      aria-hidden="true"
    >
      {platform.shortCode}
    </span>
  );
};
