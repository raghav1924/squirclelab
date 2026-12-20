"use client";

import React from "react";

export function CurvatureChart({ profile }) {
  const width = 520;
  const height = 160;
  const padX = 24;
  const padY = 18;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;
  const maxStep = profile.samples.length - 1 || 1;

  const activeCoords = profile.samples.map((s) => {
    const x = padX + (s.step / maxStep) * innerW;
    const y = padY + (1 - s.active / 100) * innerH;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const roundCoords = profile.samples.map((s) => {
    const x = padX + (s.step / maxStep) * innerW;
    const y = padY + (1 - s.round / 100) * innerH;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const activeArea = `M ${padX},${padY + innerH} L ${activeCoords.join(" L ")} L ${
    padX + innerW
  },${padY + innerH} Z`;

  return (
    <div className="glass-panel rounded-[24px] p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold tracking-tight">
            G2 Curvature Continuity
          </h3>
          <p className="text-xs text-[var(--ink-muted)]">
            Active {profile.cornerKeyword} vs classic circular arc
          </p>
        </div>
        <span className="apple-mono rounded-full bg-orange-500/12 px-3 py-1 text-xs font-semibold text-orange-700 dark:text-orange-300">
          {profile.g2Continuity}% smooth
        </span>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/60 p-2">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-40 w-full">
          <defs>
            <linearGradient id="sqCurveGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#EA580C" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#EA580C" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path d={activeArea} fill="url(#sqCurveGrad)" />
          <path
            d={`M ${roundCoords.join(" L ")}`}
            fill="none"
            stroke="#2563EB"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          <path
            d={`M ${activeCoords.join(" L ")}`}
            fill="none"
            stroke="#EA580C"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}
