# SquircleLab — CSS `corner-shape`, `superellipse(n)` & SVG Path Studio

![SquircleLab Studio Overview](docs/screenshots/01-studio-overview.png)

**SquircleLab** is a **pure JavaScript** (`Next.js 15`, `React 19`, `Tailwind CSS`) studio for designing, comparing, and exporting native **CSS `corner-shape`** (`squircle`, `superellipse(n)`, `bevel`, `scoop`, `notch`, `round`) and cross-browser **SVG `clip-path: path(...)`** fallbacks, paired with a lightweight **FastAPI** shape preset backend.

Built as **Build #37** (JavaScript edition) with a Warm Alabaster Swiss-Apple aesthetic (`#FAF9F6` canvas, Apple SF Pro typography, Terracotta `#EA580C` & Cobalt `#2563EB` accents, Light/Dark toggle, and an animated `SQUIRCLELAB` footer wordmark), reusable **RenderJet** corner stage, and **RenderJoy** Web Audio haptics.

---

## Full Workbench & Footer

![SquircleLab Full Workbench](docs/screenshots/02-full-workbench.png)

---

## Why SquircleLab?

Continuous-curvature Apple-style squircles (`corner-shape: squircle` / `superellipse(2)`) eliminate the jarring tangent snap of standard circular `border-radius`, but:
- Developers need to tune `superellipse(n)` exponents and compare them side-by-side against standard `border-radius` (`round`).
- Production apps still need `@supports not (corner-shape: ...)` SVG `clip-path: path(...)` fallbacks for browsers without native `corner-shape`.

SquircleLab generates exact Lamé superellipse SVG paths, plots G2 curvature continuity, and exports ready-to-paste **CSS (`@supports`)**, **React**, **Tailwind v4**, and **SVG Path** snippets.

---

## Architecture & Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | Next.js 15 (App Router), React 19, Pure JavaScript (`.js`/`.jsx`), Tailwind CSS |
| **Spatial & Audio** | `components/renderjet/SpatialCornerStage.jsx` (RenderJet), `lib/renderjoy/sound-engine.js` (RenderJoy) |
| **Core Engine** | `lib/squircleEngine.js` (`sampleCornerOffsets`, `buildSuperellipseSvgPath`, `evaluateCurvatureProfile`, `generateCornerCode`) |
| **Backend API** | Python FastAPI (`backend/main.py`, port `8108`) |
| **Testing** | Node.js built-in test runner (`tests/squircle.test.mjs`) + Python `unittest` (`backend/test_api.py`) |

---

## Getting Started

```bash
npm install
npm run dev
```

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --port 8108 --reload
```

### Run Tests & Build
```bash
npm test
npm run build
backend/.venv/bin/python -m unittest backend/test_api.py
```

---

## License

MIT © 2026 Jatin Sharma
