import React from 'react';

interface BrandMarkProps {
  size?: number;
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ size = 32, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="hyei1-violet" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="52%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#4C1D95" />
        </linearGradient>
        <linearGradient id="hyei1-core" x1="20" y1="16" x2="46" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#DDD6FE" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="#14161F" />
      <rect x="1.5" y="1.5" width="61" height="61" rx="14.5" stroke="url(#hyei1-violet)" strokeOpacity="0.45" strokeWidth="1.5" />
      {/* Interconnected orbital signal arc */}
      <path
        d="M11 36C8.5 29.5 13 21.5 23 18.5M53 28C55.5 34.5 51 42.5 41 45.5"
        stroke="url(#hyei1-violet)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Stylized H1 Broadcast Frame */}
      <path
        d="M17 19V45M17 32H30M30 16V48M43 18V46"
        stroke="url(#hyei1-violet)"
        strokeWidth="4.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Central play triangle representing live broadcast core */}
      <path
        d="M25.5 25.5L36.5 32L25.5 38.5V25.5Z"
        fill="url(#hyei1-core)"
      />
      {/* Outbound multi-signal waves */}
      <path
        d="M49 21C51.8 24.2 53 28 53 32M53 16C57 20.5 59 26 59 32"
        stroke="#C4B5FD"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const BrandIdentityShowcase: React.FC = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#151821] p-5 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Desktop Launcher Icon</span>
          <span className="text-xs font-mono text-violet-600 dark:text-violet-400">256px · ICO/ICNS</span>
        </div>
        <div className="h-28 rounded-lg bg-slate-100 dark:bg-[#0D0F14] flex items-center justify-center">
          <BrandMark size={72} />
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400">Charcoal squircle base with violet H1 core and multi-signal arcs.</p>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#151821] p-5 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Android Adaptive Icon</span>
          <span className="text-xs font-mono text-violet-600 dark:text-violet-400">Foreground + BG</span>
        </div>
        <div className="h-28 rounded-lg bg-slate-100 dark:bg-[#0D0F14] flex items-center justify-center">
          <div className="w-18 h-18 rounded-full bg-[#14161F] ring-2 ring-violet-500/40 flex items-center justify-center p-2">
            <BrandMark size={52} />
          </div>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400">Circle, squircle, and teardrop safe-zone geometry for realme & Play Store.</p>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#151821] p-5 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">iOS App Icon</span>
          <span className="text-xs font-mono text-violet-600 dark:text-violet-400">1024px · AppIcon</span>
        </div>
        <div className="h-28 rounded-lg bg-slate-100 dark:bg-[#0D0F14] flex items-center justify-center">
          <div className="w-18 h-18 rounded-[18px] bg-gradient-to-br from-violet-700 to-[#14161F] p-1 shadow-lg">
            <BrandMark size={64} />
          </div>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400">Continuous-curvature squircle with opaque background for Apple review.</p>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#151821] p-5 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Native Splash Screen</span>
          <span className="text-xs font-mono text-violet-600 dark:text-violet-400">Desktop & Mobile</span>
        </div>
        <div className="h-28 rounded-lg bg-[#0D0F14] border border-violet-500/30 flex flex-col items-center justify-center gap-2 px-4">
          <BrandMark size={38} />
          <div className="text-center">
            <div className="text-xs font-semibold text-white tracking-tight">Hyei1MultiStream</div>
            <div className="text-[10px] text-violet-300">One Stream. Every Platform. Your Device.</div>
          </div>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400">Cold-start splash while Rust streaming core & SQLite vault initialize.</p>
      </div>
    </div>
  );
};
