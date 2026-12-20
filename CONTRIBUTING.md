# Contributing to SquircleLab

Thank you for contributing to **SquircleLab**!

## Development Workflow

1. Branch from `main` using a descriptive branch name.
2. Keep all frontend code in **pure JavaScript** (`.js` / `.jsx`).
3. Run the verification suite before opening a PR:
   ```bash
   npm test
   npm run build
   backend/.venv/bin/python -m unittest backend/test_api.py
   ```

## Geometry Checklist

- Verify `@supports not (corner-shape: ...)` emits valid closed SVG `clip-path: path(...)` fallbacks.
