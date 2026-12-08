# Detail band below the site orbit

## Context
Switching between sites became laggy after commit `6f28ecf` (LOD fixes). The commit moved the detail tiles' altitude band up over the default site orbit, so a site switch now does tile work it never did before.

## Findings (read from the code, CPU parts timed in Node)
- The site orbit sits at altitude 0.82 (`CAMERA.orbitDistance` 1.1 at 60° tilt; 0.815 to 0.824 depending on ground height).
- Before: `maxAltitude` 0.3, so no tiles at a site. Now: `loadAltitude` 1.2 and `blendStartAltitude` 1, so 16 tiles load and draw at every site, at only 8.7% detail.
- With the settle check gone and checks every 50 ms, a flight wants every tile under its path: 32 tiles on a 20° flight, 72 on 60°, 130 on 120°. Each loaded tile costs 3 downloads, about 9 ms of geometry building on the main thread (23 ms the first time), and 2 texture uploads.
- The morph follows zoom, so the shown tiles are recalculated and re-uploaded on every frame of a flight (about 5 MB per frame for 16 tiles).

## Decisions (your answers)
- **Band starts below the orbit.** `loadAltitude` 1.2 → 0.75, `blendStartAltitude` 1 → 0.7. At the default orbit no tile is wanted, so a site switch does no tile work, like before the commit.
- **Keep loading while the view moves.** No settle check comes back.
- **Leave the morph as it is.**

## Files
- `settings.js`: the two numbers in `DETAIL`. Nothing else changes; `view/detailLoader.js` and `view/detailMath.js` already read them.

`tests/detailMathTests.js` uses its own settings object, so no test changes.

## What changes for you
- Blend now runs from about 1,216 km down to 174 km (was 1,737 km). Each wheel tick adds about a fifth more detail than now.
- Tiles start loading below about 1,303 km, one wheel tick before the blend starts.

## Still there afterwards (accepted)
- If you zoom in at a site, or tilt past about 67°, the orbit drops into the band. That zoom and tilt carry over to the next site, so that flight loads the tiles under its path again.
- While zoomed in, the morph still recalculates the shown tiles when altitude changes.

## Verification
- Headless trace of a site 1 → site 2 switch at the default orbit, before and after: 0 requests to `assets/detail/` after the change, and fewer long frames than the baseline.
- `tests/tests.html` console: all PASS.
- By hand: zoom in at a site with the wheel. Tiles blend in evenly with no pop, and the console table of shown tiles appears only once you are below the band start.
