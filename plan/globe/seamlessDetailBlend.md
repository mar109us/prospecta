# Detail tiles — seamless blend driven by zoom

## Context
Zooming in, each tile first fades in its sharp texture (800 ms), then morphs its heights (1200 ms), and tiles start one by one as their files arrive. You can see the steps. Goal: you shouldn't be able to tell when texture or heights switch.

## Decisions (your answers)
- **Zoom drives the blend.** One number per tile, `detail` 0→1, moves texture sharpness and heights **together**.
  - Zoom part: 0 at 520 km altitude, 1 at 260 km, smoothstep in between (`DETAIL.blendStartAltitude` 0.3, `blendEndAltitude` 0.15).
  - Arrival part: per tile, 0→1 over `DETAIL.arrivalMs` (1000) after it loads; back to 0 when it's no longer wanted. Only matters for late tiles or panning.
  - `detail = zoom part × arrival part`.
- **No alpha fade.** While `detail > 0` the tile is solid and the coarse globe is masked under it. At `detail` 0 the tile already looks exactly like the coarse globe: it sits on the coarse triangles, and the shader's existing "coarse look" (from the edge feather) is how the coarse globe is lit. So the mask switch can't be seen.
- **Shader:** a new `detailAmount` uniform multiplies `tileWeight`, so the WAC shade and the sharp normals blend in with `detail`. Heights use `setMorph(geometry, detail)`. Mask G channel = `detail`, so neighbour feathering follows too.
- **Prefetch:** tiles load below `DETAIL.loadAltitude` 0.375 (~650 km), still waiting for the view to settle. They're usually ready before the blend starts.

## Files
- `settings.js`: `DETAIL` loses `maxAltitude`, `fadeMs`, `morphMs`; gains `loadAltitude`, `blendStartAltitude`, `blendEndAltitude`, `arrivalMs`.
- `view/detailMath.js`: replace `stepLevel`/`levelLook` with `stepArrival(arrival, isWanted, deltaMs, settings)`, `zoomDetail(altitude, settings)` and `tileLook(detail)` (isVisible, detail).
- `view/detailLoader.js`: `entry.level` → `entry.arrival`; `animateTiles` computes the zoom part once per frame; load check uses `loadAltitude`.
- `view/detailTile.js`: `applyLevel` → `applyDetail(loadedTile, detail)` sets the uniform, morph, visibility, overlay clones.
- `view/detailShader.js`: `detailAmount` uniform; material opacity 1.
- `view/detailMask.js`: `setMaskTiles` reads `detail` instead of `opacity`.
- `tests/detailMathTests.js`: replace the level tests with ones for the new functions ("zoom detail is 0 above blend start", "is 1 below blend end", "arrival reaches 1 after arrivalMs", "arrival falls back to 0 when not wanted").
- After you accept: save this plan as `plan/globe/seamlessDetailBlend.md`.

## Risk
If the tile at `detail` 0 differs even slightly from the coarse globe, you'd see a faint pop where the mask switches. Fallback: a short alpha fade over the first ~5% of `detail` only.

## Verification
- `tests/tests.html` console: all PASS.
- Zoom in and out slowly and fast over a baked region: no visible step and no tile-by-tile pop; with `console.table` of shown tiles and their `detail`.
- Headless screenshot at `detail` 0 with and without the tile shown; the pixel difference should be ≈ 0.
