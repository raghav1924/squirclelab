export const CORNER_SHAPES = [
  { id: "squircle", label: "Squircle", keyword: "squircle", defaultExp: 2.0 },
  { id: "superellipse", label: "Superellipse(n)", keyword: "superellipse(2.6)", defaultExp: 2.6 },
  { id: "round", label: "Round (Classic)", keyword: "round", defaultExp: 1.0 },
  { id: "bevel", label: "Bevel", keyword: "bevel", defaultExp: 0.5 },
  { id: "scoop", label: "Scoop", keyword: "scoop", defaultExp: -1.0 },
  { id: "notch", label: "Notch", keyword: "notch", defaultExp: -2.0 },
];

/**
 * Generates normalized quadrant points (u, v) in [0, 1]^2 from the straight edge
 * to the corner apex, where (0, 0) is the outer corner vertex and (1, 1) is the
 * inner radius pivot.
 * Returns points (dx, dy) representing offset inward from the outer corner vertex.
 */
export function sampleCornerOffsets(shape, exponent = 2.0, steps = 16) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    if (shape === "notch") {
      pts.push({ dx: t < 0.5 ? 0 : 1, dy: t < 0.5 ? 1 : 0 });
    } else if (shape === "bevel") {
      pts.push({ dx: t, dy: 1 - t });
    } else if (shape === "scoop") {
      const theta = t * (Math.PI / 2);
      pts.push({
        dx: Number(Math.sin(theta).toFixed(4)),
        dy: Number(Math.cos(theta).toFixed(4)),
      });
    } else {
      // round uses k = 2 (circle); squircle/superellipse uses k = 2 * clamp(exponent, 1, 5)
      const k = shape === "round" ? 2 : 2 * Math.max(1.0, Math.min(5.0, exponent));
      const theta = t * (Math.PI / 2);
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      const x = 1 - Math.pow(Math.max(0, cosT), 2 / k);
      const y = 1 - Math.pow(Math.max(0, sinT), 2 / k);
      pts.push({
        dx: Number(x.toFixed(4)),
        dy: Number(y.toFixed(4)),
      });
    }
  }
  return pts;
}

/**
 * Builds a closed SVG path string for a box of (width x height) with a given
 * corner radius, corner-shape keyword, and superellipse exponent.
 */
export function buildSuperellipseSvgPath(
  width,
  height,
  radius,
  shape = "squircle",
  exponent = 2.0
) {
  const r = Math.max(0, Math.min(radius, Math.min(width, height) / 2));
  if (r === 0) {
    return `M 0 0 L ${width} 0 L ${width} ${height} L 0 ${height} Z`;
  }

  const offsets = sampleCornerOffsets(shape, exponent, 14);
  const commands = [];

  // Top-left corner: starts at (0, r) -> (r, 0)
  commands.push(`M 0 ${r.toFixed(2)}`);
  if (shape === "notch") {
    commands.push(`L ${r.toFixed(2)} ${r.toFixed(2)} L ${r.toFixed(2)} 0`);
  } else {
    for (const p of offsets) {
      commands.push(`L ${(p.dx * r).toFixed(2)} ${(p.dy * r).toFixed(2)}`);
    }
  }

  // Top edge -> Top-right corner: (width - r, 0) -> (width, r)
  commands.push(`L ${(width - r).toFixed(2)} 0`);
  if (shape === "notch") {
    commands.push(`L ${(width - r).toFixed(2)} ${r.toFixed(2)} L ${width} ${r.toFixed(2)}`);
  } else {
    for (const p of offsets) {
      commands.push(`L ${(width - p.dy * r).toFixed(2)} ${(p.dx * r).toFixed(2)}`);
    }
  }

  // Right edge -> Bottom-right corner: (width, height - r) -> (width - r, height)
  commands.push(`L ${width} ${(height - r).toFixed(2)}`);
  if (shape === "notch") {
    commands.push(
      `L ${(width - r).toFixed(2)} ${(height - r).toFixed(2)} L ${(width - r).toFixed(2)} ${height}`
    );
  } else {
    for (const p of offsets) {
      commands.push(
        `L ${(width - p.dx * r).toFixed(2)} ${(height - p.dy * r).toFixed(2)}`
      );
    }
  }

  // Bottom edge -> Bottom-left corner: (r, height) -> (0, height - r)
  commands.push(`L ${r.toFixed(2)} ${height}`);
  if (shape === "notch") {
    commands.push(`L ${r.toFixed(2)} ${(height - r).toFixed(2)} L 0 ${(height - r).toFixed(2)}`);
  } else {
    for (const p of offsets) {
      commands.push(`L ${(p.dy * r).toFixed(2)} ${(height - p.dx * r).toFixed(2)}`);
    }
  }

  commands.push("Z");
  return commands.join(" ");
}

/**
 * Evaluates curvature continuity metrics for the SVG telemetry chart.
 */
export function evaluateCurvatureProfile(config) {
  const { shape, exponent, radius } = config;
  const g2Continuity =
    shape === "squircle" || shape === "superellipse"
      ? Math.min(99, Math.round(78 + exponent * 6))
      : shape === "round"
        ? 64
        : 20;

  const samples = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const roundVal = Math.sin(t * Math.PI) * 65;
    const squircleVal =
      shape === "bevel"
        ? 25
        : shape === "scoop" || shape === "notch"
          ? Math.abs(Math.cos(t * Math.PI)) * 55
          : Math.pow(Math.sin(t * Math.PI), 0.72) * (65 + Math.min(30, exponent * 8));
    samples.push({
      step: i,
      round: Number(roundVal.toFixed(1)),
      active: Number(squircleVal.toFixed(1)),
    });
  }

  return {
    g2Continuity,
    effectiveRadius: radius,
    cornerKeyword:
      shape === "superellipse" ? `superellipse(${exponent.toFixed(1)})` : shape,
    samples,
  };
}

/**
 * Generates CSS (@supports corner-shape + SVG clip-path fallback), React JSX,
 * and Tailwind CSS v4 snippets.
 */
export function generateCornerCode(config) {
  const keyword =
    config.shape === "superellipse"
      ? `superellipse(${config.exponent.toFixed(1)})`
      : config.shape;

  const svgPath = buildSuperellipseSvgPath(
    config.width,
    config.height,
    config.radius,
    config.shape,
    config.exponent
  );

  const css = `.squircle-card {
  width: ${config.width}px;
  height: ${config.height}px;
  border-radius: ${config.radius}px;
  /* Progressive enhancement for Chromium 139+ */
  corner-shape: ${keyword};
}

/* Cross-browser SVG path fallback */
@supports not (corner-shape: ${keyword}) {
  .squircle-card {
    border-radius: 0;
    clip-path: path("${svgPath}");
  }
}`;

  const react = `export function SquircleSurface({ children }) {
  return (
    <div
      style={{
        width: ${config.width},
        height: ${config.height},
        borderRadius: ${config.radius},
        cornerShape: "${keyword}",
      }}
      className="relative overflow-hidden border border-black/10 bg-white shadow-sm"
    >
      {children}
    </div>
  );
}`;

  const tailwind = `/* Tailwind CSS v4 arbitrary corner-shape utility */
<div className="w-[${config.width}px] h-[${config.height}px] rounded-[${config.radius}px] [corner-shape:${keyword}]">
  ...
</div>`;

  return { css, react, tailwind, svgPath };
}
