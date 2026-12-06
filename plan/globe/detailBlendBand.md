# Detail tiles — wider, even blend band

## Context
The first zoom-driven blend (520 km → 260 km, smoothstep) took only about 5 wheel ticks, so it felt like a switch. Tiles on a spot you zoomed onto fast arrived late and popped in over 1 s.

## Decisions
- Blend from 1,740 km to 175 km (`blendStartAltitude` 1, `blendEndAltitude` 0.1, the closest zoom).
- Log scale: `(ln start − ln altitude) / (ln start − ln end)`. One wheel tick changes altitude by a percentage, so every tick adds the same detail (about 5%).
- Tiles load below about 2,100 km (`loadAltitude` 1.2), before the blend starts.
- Late tiles ease in over 3 s (`arrivalMs` 3000).

## Files
`settings.js`, `view/detailMath.js` (`zoomDetail`), `tests/detailMathTests.js`.

## Revision: late tiles appear instantly
- `arrivalMs` 0: a late tile shows at full detail the moment it loads (`stepArrival` returns 1 or 0 straight away).
- No settle wait (`settleDeg` removed): downloads start on the first check after a jump. Cost: some wasted downloads while panning fast.
