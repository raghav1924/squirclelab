"use client";

import React from "react";

/**
 * Custom geometric SVG brand mark for SquircleLab.
 * Contrasts a continuous superellipse outer squircle with a dashed circular arc inside.
 */
export function SquircleLabLogo({ size = 36 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="SquircleLab Logo"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="sqGrad" x1="3" y1="3" x2="37" y2="37" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EA580C" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
      </defs>
      {/* Continuous Superellipse Squircle */}
      <path
        d="M 20 2 C 33 2, 38 7, 38 20 C 38 33, 33 38, 20 38 C 7 38, 2 33, 2 20 C 2 7, 7 2, 20 2 Z"
        fill="url(#sqGrad)"
      />
      {/* Inner dashed standard circle comparison */}
      <rect
        x="10.5"
        y="10.5"
        width="19"
        height="19"
        rx="6"
        stroke="#FFFFFF"
        strokeOpacity="0.88"
        strokeWidth="1.6"
        strokeDasharray="3 2.5"
      />
      <circle cx="20" cy="20" r="3.2" fill="#FFFFFF" />
    </svg>
  );
}
