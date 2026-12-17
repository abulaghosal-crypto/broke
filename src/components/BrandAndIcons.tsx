import React from 'react';

export const FortoraLogo: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
    <svg
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="28" height="28" rx="6" fill="#2563EB" />
      <path
        d="M7 19L12.5 9L16 14.5L21 8"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.5 8H21V11.5"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
    {!compact && (
      <span className="font-display text-base font-bold tracking-tight text-white">
        Fortora Avex Trade
      </span>
    )}
  </div>
);

export const GatewayBadgeIcon: React.FC<{ symbol: string }> = ({ symbol }) => {
  const upper = symbol.toUpperCase();
  if (upper === 'BTC') {
    return (
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400 border border-amber-500/25 shrink-0">
        <span className="font-mono text-sm font-bold">₿</span>
      </div>
    );
  }
  if (upper === 'ETH') {
    return (
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-400 border border-indigo-500/25 shrink-0">
        <span className="font-mono text-sm font-bold">Ξ</span>
      </div>
    );
  }
  if (upper === 'USDC') {
    return (
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/15 text-sky-400 border border-sky-500/25 shrink-0">
        <span className="font-mono text-xs font-bold">USD</span>
      </div>
    );
  }
  return (
    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 shrink-0">
      <span className="font-mono text-sm font-bold">₮</span>
    </div>
  );
};
