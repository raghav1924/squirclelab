"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Sun, Moon, Volume2, VolumeX, Plus, Trash2 } from "lucide-react";
import {
  CORNER_SHAPES,
  evaluateCurvatureProfile,
  generateCornerCode,
} from "@/lib/squircleEngine";
import { BUILTIN_SHAPES } from "@/lib/presets";
import { soundEngine } from "@/lib/renderjoy/sound-engine";
import { SquircleLabLogo } from "@/components/SquircleLabLogo";
import { SpatialCornerStage } from "@/components/renderjet/SpatialCornerStage";
import { CurvatureChart } from "@/components/CurvatureChart";
import { CornerCodeExport } from "@/components/CornerCodeExport";

const API_BASE = "http://127.0.0.1:8108";

export default function SquircleLabPage() {
  const [dark, setDark] = useState(false);
  const [audioOn, setAudioOn] = useState(true);
  const [presets, setPresets] = useState(BUILTIN_SHAPES);
  const [config, setConfig] = useState(BUILTIN_SHAPES[0]);
  const [apiStatus, setApiStatus] = useState("local");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    soundEngine.enabled = audioOn;
  }, [audioOn]);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/shapes`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setPresets(data);
          setApiStatus("online");
        }
      })
      .catch(() => {
        if (active) setApiStatus("local");
      });
    return () => {
      active = false;
    };
  }, []);

  const profile = useMemo(() => evaluateCurvatureProfile(config), [config]);
  const codeBundle = useMemo(() => generateCornerCode(config), [config]);

  const saveShape = async () => {
    soundEngine.play("copy");
    const custom = {
      ...config,
      id: `custom-${Date.now()}`,
      name: `${config.name} Variant`,
    };
    setPresets((prev) => [custom, ...prev]);
    try {
      const res = await fetch(`${API_BASE}/api/shapes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(custom),
      });
      if (res.ok) setApiStatus("online");
    } catch {
      // local fallback
    }
  };

  const deleteShape = async (id) => {
    soundEngine.play("toggle");
    setPresets((prev) => prev.filter((p) => p.id !== id));
    try {
      await fetch(`${API_BASE}/api/shapes/${id}`, { method: "DELETE" });
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Swiss Architectural Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--canvas)]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <SquircleLabLogo size={36} />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold tracking-tight">
                  SquircleLab
                </span>
                <span className="apple-mono rounded-full bg-orange-500/12 px-2 py-0.5 text-[10px] font-semibold text-orange-700 dark:text-orange-300">
                  JS · corner-shape
                </span>
              </div>
              <p className="text-[11px] text-[var(--ink-muted)]">
                superellipse(n) · squircle · SVG clip-path studio
              </p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-solid)] p-1">
            {CORNER_SHAPES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  soundEngine.play("click");
                  setConfig((c) => ({
                    ...c,
                    shape: s.id,
                    exponent: s.defaultExp,
                  }));
                }}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  config.shape === s.id
                    ? "bg-[#18181B] text-white dark:bg-orange-500 dark:text-zinc-950"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-solid)] px-3 py-1 text-[11px] font-medium">
              <span
                className={`h-2 w-2 rounded-full ${
                  apiStatus === "online" ? "bg-emerald-500" : "bg-amber-400"
                }`}
              />
              FastAPI {apiStatus}
            </span>

            <button
              type="button"
              onClick={() => setAudioOn((v) => !v)}
              aria-label="Toggle audio"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-solid)] transition hover:bg-[var(--surface-muted)]"
            >
              {audioOn ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.play("toggle");
                setDark((v) => !v);
              }}
              aria-label="Toggle theme"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-solid)] transition hover:bg-[var(--surface-muted)]"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Split-Canvas Architectural Workspace */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left 7 Cols: Stage + Chart + Code Export */}
          <div className="space-y-6 lg:col-span-7">
            <SpatialCornerStage config={config} />
            <CurvatureChart profile={profile} />
            <CornerCodeExport bundle={codeBundle} />
          </div>

          {/* Right 5 Cols: Precision Geometry Inspector & Presets */}
          <div className="space-y-6 lg:col-span-5">
            <div className="glass-panel rounded-[28px] p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold tracking-tight">
                    Geometry Parameters
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Tune radius, superellipse(n), and box proportions
                  </p>
                </div>
                <button
                  type="button"
                  onClick={saveShape}
                  className="inline-flex items-center gap-1 rounded-full bg-[#18181B] px-3.5 py-1.5 text-xs font-medium text-white transition hover:opacity-90 dark:bg-orange-500 dark:text-zinc-950"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Save Shape
                </button>
              </div>

              <div className="mt-5 space-y-4 text-xs">
                <div>
                  <div className="flex justify-between font-medium">
                    <span>Corner Radius</span>
                    <span className="apple-mono">{config.radius}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={96}
                    step={2}
                    value={config.radius}
                    onChange={(e) =>
                      setConfig((c) => ({ ...c, radius: Number(e.target.value) }))
                    }
                    className="mt-1.5 w-full accent-[#EA580C]"
                  />
                </div>

                <div>
                  <div className="flex justify-between font-medium">
                    <span>Superellipse Exponent (n)</span>
                    <span className="apple-mono">{config.exponent.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min={1.0}
                    max={4.5}
                    step={0.1}
                    value={Math.max(1.0, config.exponent)}
                    onChange={(e) =>
                      setConfig((c) => ({
                        ...c,
                        shape: "superellipse",
                        exponent: Number(e.target.value),
                      }))
                    }
                    className="mt-1.5 w-full accent-[#EA580C]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="flex justify-between font-medium">
                      <span>Width</span>
                      <span className="apple-mono">{config.width}px</span>
                    </div>
                    <input
                      type="range"
                      min={180}
                      max={440}
                      step={10}
                      value={config.width}
                      onChange={(e) =>
                        setConfig((c) => ({ ...c, width: Number(e.target.value) }))
                      }
                      className="mt-1.5 w-full accent-[#2563EB]"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between font-medium">
                      <span>Height</span>
                      <span className="apple-mono">{config.height}px</span>
                    </div>
                    <input
                      type="range"
                      min={140}
                      max={280}
                      step={10}
                      value={config.height}
                      onChange={(e) =>
                        setConfig((c) => ({ ...c, height: Number(e.target.value) }))
                      }
                      className="mt-1.5 w-full accent-[#2563EB]"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/60 px-3.5 py-2.5">
                  <span className="font-medium">Surface Accent</span>
                  <div className="flex items-center gap-2">
                    {["#2563EB", "#EA580C", "#18181B", "#0F766E"].map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        aria-label={`Color ${hex}`}
                        onClick={() => {
                          soundEngine.play("click");
                          setConfig((c) => ({ ...c, surfaceColor: hex }));
                        }}
                        className={`h-5 w-5 rounded-full border-2 transition ${
                          config.surfaceColor === hex
                            ? "border-[#18181B] scale-110 dark:border-white"
                            : "border-transparent"
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Saved Presets */}
            <div className="glass-panel rounded-[28px] p-5 shadow-sm">
              <h3 className="text-sm font-semibold tracking-tight">
                Curvature Presets
              </h3>
              <p className="text-xs text-[var(--ink-muted)]">
                Switch between Apple squircle, bevel, and scoop geometries
              </p>

              <div className="mt-3 space-y-2">
                {presets.map((p) => (
                  <div
                    key={p.id}
                    className={`flex items-center justify-between rounded-2xl border px-3.5 py-2.5 text-xs transition ${
                      config.id === p.id
                        ? "border-orange-500 bg-orange-500/10 font-semibold"
                        : "border-[var(--border)] bg-[var(--surface-solid)] hover:bg-[var(--surface-muted)]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.play("click");
                        setConfig(p);
                      }}
                      className="flex-1 text-left"
                    >
                      <span>{p.name}</span>
                      <span className="apple-mono ml-2 text-[10px] text-[var(--ink-muted)]">
                        {p.shape} · {p.radius}px
                      </span>
                    </button>
                    {p.id.startsWith("custom-") && (
                      <button
                        type="button"
                        onClick={() => deleteShape(p.id)}
                        aria-label={`Delete ${p.name}`}
                        className="ml-2 text-[var(--ink-muted)] hover:text-rose-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Multi-Column Footer with Oversized Animated Brand Wordmark */}
      <footer className="mt-10 border-t border-[var(--border)] bg-[var(--surface-solid)] pt-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-2 gap-8 pb-8 sm:grid-cols-4">
            <div className="col-span-2 sm:col-span-1">
              <div className="flex items-center gap-2.5 font-semibold">
                <SquircleLabLogo size={28} />
                SquircleLab
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                Pure JavaScript studio for CSS{" "}
                <code className="apple-mono">corner-shape</code>,{" "}
                <code className="apple-mono">superellipse(n)</code>, and SVG{" "}
                <code className="apple-mono">clip-path</code> fallbacks.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Keywords
              </h4>
              <ul className="mt-3 space-y-2 text-xs">
                <li>squircle</li>
                <li>superellipse(n)</li>
                <li>bevel &amp; scoop</li>
                <li>notch</li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Packages
              </h4>
              <ul className="mt-3 space-y-2 text-xs">
                <li>RenderJet Stage</li>
                <li>RenderJoy Audio</li>
                <li>FastAPI Shape API</li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Stack
              </h4>
              <ul className="mt-3 space-y-2 text-xs">
                <li>Next.js 15 (JavaScript)</li>
                <li>SF Pro Typography</li>
                <li>MIT Open Source</li>
              </ul>
            </div>
          </div>

          <div className="overflow-hidden border-t border-[var(--border)] pt-6 text-center">
            <div className="squircle-wordmark select-none text-[clamp(2.8rem,12vw,9.5rem)] font-black leading-[0.88] tracking-tighter">
              SQUIRCLELAB
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
