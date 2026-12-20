"use client";

import React, { useMemo, useRef, useState } from "react";
import { Eye, EyeOff, Sparkles } from "lucide-react";
import { buildSuperellipseSvgPath } from "@/lib/squircleEngine";
import { soundEngine } from "@/lib/renderjoy/sound-engine";

export function SpatialCornerStage({ config }) {
  const stageRef = useRef(null);
  const [pointer, setPointer] = useState({ x: 50, y: 40 });
  const [showRoundOverlay, setShowRoundOverlay] = useState(true);

  const activePath = useMemo(
    () =>
      buildSuperellipseSvgPath(
        config.width,
        config.height,
        config.radius,
        config.shape,
        config.exponent
      ),
    [config]
  );

  const roundPath = useMemo(
    () =>
      buildSuperellipseSvgPath(
        config.width,
        config.height,
        config.radius,
        "round",
        1.0
      ),
    [config.width, config.height, config.radius]
  );

  const handleMouseMove = (e) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPointer({
      x: Math.round(((e.clientX - rect.left) / rect.width) * 100),
      y: Math.round(((e.clientY - rect.top) / rect.height) * 100),
    });
  };

  const keyword =
    config.shape === "superellipse"
      ? `superellipse(${config.exponent.toFixed(1)})`
      : config.shape;

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMouseMove}
      className="glass-panel relative overflow-hidden rounded-[28px] p-6 shadow-sm"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(460px circle at ${pointer.x}% ${pointer.y}%, rgba(234,88,12,0.09), transparent 65%)`,
        }}
      />

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-orange-700 dark:text-orange-300">
              <Sparkles className="h-3 w-3" />
              RenderJet Corner Stage
            </span>
            <span className="apple-mono text-[11px] text-[var(--ink-muted)]">
              corner-shape: {keyword} · {config.radius}px
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            {config.name}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.play("toggle");
            setShowRoundOverlay((v) => !v);
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-solid)] px-3.5 py-1.5 text-xs font-medium transition hover:bg-[var(--surface-muted)]"
        >
          {showRoundOverlay ? (
            <>
              <Eye className="h-3.5 w-3.5 text-blue-600" />
              Round Overlay ON
            </>
          ) : (
            <>
              <EyeOff className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
              Round Overlay OFF
            </>
          )}
        </button>
      </div>

      {/* Blueprint Architectural Viewport */}
      <div className="blueprint-grid relative flex min-h-[320px] items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/60 p-8">
        <svg
          width={config.width}
          height={config.height}
          viewBox={`0 0 ${config.width} ${config.height}`}
          className="max-w-full drop-shadow-xl transition-all duration-200"
          role="img"
          aria-label={`Corner shape preview for ${keyword}`}
        >
          <defs>
            <linearGradient id="surfaceGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={config.surfaceColor} stopOpacity="0.96" />
              <stop offset="100%" stopColor="#18181B" stopOpacity="0.88" />
            </linearGradient>
          </defs>

          {/* Active superellipse / corner-shape body */}
          <path d={activePath} fill="url(#surfaceGrad)" />

          {/* Optional dashed classic border-radius (round) comparison */}
          {showRoundOverlay && (
            <path
              d={roundPath}
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.85"
              strokeWidth="1.75"
              strokeDasharray="6 4"
            />
          )}

          {/* Center label inside shape */}
          <text
            x={config.width / 2}
            y={config.height / 2 - 6}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="14"
            fontWeight="600"
            fontFamily="-apple-system, BlinkMacSystemFont, sans-serif"
          >
            corner-shape: {keyword}
          </text>
          <text
            x={config.width / 2}
            y={config.height / 2 + 16}
            textAnchor="middle"
            fill="#FFFFFF"
            fillOpacity="0.78"
            fontSize="11"
            fontFamily="SF Mono, ui-monospace, monospace"
          >
            {config.width} × {config.height} · r={config.radius}px
          </text>
        </svg>

        {showRoundOverlay && (
          <div className="apple-mono absolute bottom-3 right-3 rounded-full border border-[var(--border)] bg-[var(--surface-solid)]/90 px-3 py-1 text-[10px] text-[var(--ink-muted)]">
            Dashed line = classic CSS border-radius: {config.radius}px
          </div>
        )}
      </div>
    </div>
  );
}
