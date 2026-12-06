# Walk mode hides routes, overlays and markers

## Context

When you press `visit`, the map drawings stay on screen: the route lines hang in the
sky like ribbons, ticked overlays colour the ground you stand on, and the white circle
around the site and the numbered markers are still drawn. You want none of that while
walking. On `exit` everything must be back exactly as it was.

## Decisions (from the questions)

- Hidden while walking: route lines, every overlay (resources, sunlight, flat, slope,
  the circle around the selected site) and the site markers.
- One folder: a `THREE.Group` named `globe.orbitOnly` holds everything that is only
  shown from orbit. Walk mode switches the folder off, `exit` switches it on.

## Why a folder

three.js skips a hidden object and everything inside it. So the items inside keep their
own `visible` switch (ticked toggle, loaded dataset, near side of the Moon) and nobody
has to remember or restore anything. A layer that finishes loading while you walk shows
up when you come back, not during the walk.

## Changes

| File | Change |
|---|---|
| view/globe.js | New `createOrbitOnly(scene)` (makes the group, adds it to the scene), called in `createGlobe`, stored as `orbitOnly` on the globe |
| view/overlay.js | `createChunk`: `globe.scene.add(mesh)` → `globe.orbitOnly.add(mesh)` (resources and sunlight both use this) |
| view/slopeOverlay.js | `createSlopeOverlay`: same one-word change (flat, slope dots, site circle) |
| view/routes.js | `createRouteGroups`: `globe.scene.add(lines)` → `globe.orbitOnly.add(lines)` |
| view/markers.js | `createMarkerGroup`: `globe.scene.add(group)` → `globe.orbitOnly.add(group)` |
| view/firstPerson.js | `setWalking(globe, isWalking)` also sets the folder and logs it; its two callers pass `globe` |

```js
// view/globe.js
function createOrbitOnly(scene) {
   const orbitOnly = new THREE.Group();
   scene.add(orbitOnly);
   return orbitOnly;
}

// view/firstPerson.js
function setWalking(globe, isWalking) {
  document.body.classList.toggle("is-walking", isWalking);
  globe.orbitOnly.visible = !isWalking;
  console.log(`Orbit-only drawings visible: ${globe.orbitOnly.visible}`);
}
```

## Stays as it is

- Toggles, ticks, the selected site, the routes themselves: nothing is unticked or
  cleared, it is only not drawn.
- The Moon, the detail tiles and the ground patch under your feet.
- The overlay copies on detail tiles: they are children of the overlay meshes
  (view/detailOverlays.js), so they hide with them.
- Draw order: a group with the default `renderOrder` sorts like the scene itself
  (checked in vendor/three.module.js).
- The route labels are HTML, already hidden by `body.is-walking .route-labels`.
- The debug crater jump enters walk mode through the same function, so it gets the same
  behaviour.

## Tests

No new unit test: every changed file imports three.js, and tests/tests.html cannot load
three.js (it has no import map), which is why the existing tests only cover the math
files. I check this one in the running app instead and run the existing tests to see
that nothing else broke.

## Verification

1. Tick iron, flat and slope → find sites → site 1 is selected (routes, circle and
   markers show) → `visit`: no colour on the ground, no ribbons in the sky, no marker.
2. `exit`: overlays, routes, circle and markers are back, same ticks, same site.
3. Console: "Orbit-only drawings visible: false" on visit, "true" on exit.
4. tests/tests.html: all 191 tests print PASS.
5. I take a before and an after screenshot of walk mode in my headless browser.

## After approval

1. Save this plan as `plan/globe/hideOverlaysWhileWalking.md`.
2. Make the six changes, run the checks, list every file I touched.
