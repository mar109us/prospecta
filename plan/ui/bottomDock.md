# UI rework: bottom dock

## Context

The current UI has controls in all four corners, a left panel that covers the Moon and
scrolls, panels that collide on phones, a walk mode that keeps every panel on screen,
and no colour or size system. Nothing shows the flow: pick resources → find sites →
pick a site → visit it. We settled the design one decision at a time and you finished
it in the mockup. This plan builds that mockup.

Removed on purpose: the colour scales and ranges, the site score, the coordinates on
the site cards, sites 4 and 5, the free walk button and the walk controls hint.

## Mockup

https://claude.ai/artifact/QHyA78z3454mLXpLdaw61r (as it was on 5 December 2026)

Seven boards: desktop (Moon view, layers, sites, walk) and phone (Moon view, layers,
sites). The mockup is the reference for how things look and move. Its sizes, colours,
shadows and timings are copied into CSS variables.

## What gets built

| Part | From the mockup |
|---|---|
| Dock | Two pill buttons at the bottom: `layers` and `sites`. The open one looks pressed in and amber. Clicking it again closes the card. |
| Card | One box above the dock holds both cards. It slides up out of the dock (1 s), changes size when you switch card (0.5 s) while the content fades over, and blurs the Moon behind it. |
| Layers card | Headings `resource` and `condition`. 12 resource toggles, 4 per row, then flat, slope, sunlight. No swatches: off is raised and grey, on is pressed in and tinted with the layer's colour. Below: `find sites` (green), `clear` (rust), then the status line. |
| Sites card | 3 cards. Big engraved number, one row per ticked resource (colour chip, name, km), then slope and flat ground. The selected card is brighter and raised. Every card has `visit`, but only the selected card's is lit and clickable. |
| Walking | Starts from `visit` only. Logo, card and dock hide; only `exit` shows, top right. |
| Phone | Dock as wide as the screen, 3 toggles per row, bigger touch targets. Sites become a swipe carousel: one card per swipe, neighbours peek in, dots below, and the centred card is the selected one. No `visit` on touch screens. |
| Text | Written lowercase. Dock buttons, action buttons and headings are shown in capitals by CSS. |
| Colours | Dark see-through card, off-white text `#F2F1EC` in five strengths, three soft tints: green = go, rust = clear and warnings, amber = open tab. Only data has full colour. |

Kept from our earlier decisions: `html { font-size: clamp(14px, 1.7vh, 18px); }`, one
style.css in sections with variables at the top, a search that stops early removes old
markers, routes and cards, `clear` unticks resources and removes the sites, no
first-visit hint.

## Gaps I filled (the mockup does not show these; say so if you disagree)

- Toggles stay real checkboxes with a `<label>`, styled like the mockup's buttons, so
  view/layerToggles.js and the toggle ids stay as they are.
- A loading layer reads `iron…` instead of `Iron (loading…)`, because toggles now have
  a fixed width.
- `searching…` and search problems show in the status line. A problem fades out after
  3 s. A long message wraps and the card grows.
- Load errors (`#error`) move to a line under the logo.
- The debug crater picker moves to the bottom right corner.
- The phone board's two capitalised sentences become lowercase like the desktop board,
  and the empty text says "find sites", like the button.

## Files

| File | Change |
|---|---|
| main.html | Sidebar, results aside and walk button become: logo, error line, `.bottom` (one `.shell` with the two cards, then the dock), `exit` button, the SVG filter for the engraved number |
| style.css | Rewritten in sections: variables, base, logo, button, dock, shell, layers, sites, walk, route labels, debug, phone |
| view/dock.js (new, replaces view/panelToggle.js) | Opens one card at a time, closes it, sets `aria-expanded`, logs. From step 8 it also fits the shell to the open card |
| view/layersCard.js (renamed from view/resourcePanel.js) | One flat list of toggles: no swatch, no legend slots, no dividers |
| view/sitesCard.js (renamed from view/searchPanel.js) | New site cards, `showSelectedSite`, `visit`, empty text, status fade, dots; `rankHue` and `formatLatLon` removed |
| view/firstPerson.js | Sets `body.is-walking` instead of relabelling a button; wires `exit`; `screenCentreStart`, `toggleFirstPerson` and `setButtonLabel` removed |
| view/text.js | `layerColour(datasetName)` next to `layerLabel` |
| view/routes.js | Export `clearRoutes` |
| app/search.js | `searchProblem`, `clearSearch`, `visitSpot`; opens the sites card when sites are found or a marker is clicked |
| app/resourceLayers.js | Remove the legend call; short loading label |
| app/sunlightLayer.js | Remove the legend call |
| main.js | Wire the dock and pass it to the search; remove the legend and panel-toggle calls |
| settings.js | `LANDING.resultCount` 5 → 3; remove `RESULTS`, both `legendPrefix` lines and every `section` (nothing reads them any more); add `UI.statusVisibleMs` |
| Deleted | view/legend.js, view/panelToggle.js, tests/legendTests.js, tests/panelToggleTests.js, tests/resourcePanelTests.js, tests/searchPanelTests.js |
| tests/ | New dockTests.js, layersCardTests.js, sitesCardTests.js; tests.html list updated |

Say so if you would rather keep the old file names (resourcePanel.js, searchPanel.js).

## Steps

I do all nine steps in one run without waiting between them, as you asked. Each step
still leaves the app working, and I check it (tests, a screenshot) before starting the
next. After each step I post a few lines: what changed, why, and every new CSS or JS
feature in one line. At the end I list every file I touched.

1. **Variables and one button** (style.css, classes in main.html). The mockup's
   colours, sizes and timings as variables in `:root`, the `clamp` font size, one
   `.button` with a go and a stop variant instead of three copies. Layout unchanged.
2. **Dock and shell** (main.html, style.css, view/dock.js, main.js, tests). The new
   page structure. Cards open and close instantly for now. `.bottom` is a layout box
   with `pointer-events: none`, the same trick as today's `.sidebar`, so the Moon stays
   draggable around the card. The old panel content moves into the cards as it is; the
   walk button stays until step 6.
3. **Layers card** (view/layersCard.js, main.html, style.css, settings.js,
   app/resourceLayers.js, app/sunlightLayer.js, main.js, tests). Two `<fieldset>`s with
   a `<legend>` each, toggles in a wrapping flex row with a fixed width, `find sites`
   and `clear`, the status line. The legends are deleted.
4. **Sites card** (view/sitesCard.js, view/text.js, app/search.js, settings.js,
   style.css, tests). Each site is an `<article>`. Clicking a card selects it and
   `showSelectedSite` marks it. The cards are drawn first and site 1 is selected after,
   so the mark has a card to land on. Result count becomes 3.
5. **Search flow** (app/search.js, view/routes.js, view/sitesCard.js, main.js).
   `searchProblem` returns the message or `null`. A search without sites calls
   `clearSearch` (`showMarkers(group, [])`, `clearRoutes`, `setFocus(overlay, null)`,
   `cancelSpotFocus`); `clear` calls it too. Found sites open the sites card; so does a
   marker click. The status fades.
6. **Visit and exit** (view/sitesCard.js, app/search.js, view/firstPerson.js,
   main.html, style.css). `visit` calls the existing `enterFirstPersonAt` with a start
   built from `latLonToScenePosition` + `northOf`, like debug/craterJump.js does.
   `body.is-walking` hides logo and `.bottom` and shows `exit`. The walk button and the
   free walk code go. Two choices I make so the run does not stop: route labels hide
   while walking, and `exit` flies the camera back to the visited site, because the
   mockup's exit returns to the site view. Each is one small rule and easy to undo.
7. **Depth** (style.css, main.html). Raised and pressed shadows, the three tints, the
   engraved number (an SVG filter copied from the mockup, like the logo it is an asset
   rather than code to read), the fading colour chip, the blur behind the card.
8. **Motion** (style.css, view/dock.js). Slide up and down, size change between cards,
   content fade, press-in on click, the slow shine on `find sites` and `visit`. CSS
   cannot animate to `height: auto`, so dock.js measures the open card and gives the
   shell that height (about 10 lines). All motion is switched off for people who ask
   their system for less of it.
9. **Phone** (style.css, view/sitesCard.js). Inside the existing `max-width: 800px`
   query: full-width shell and dock, 3 toggles per row, taller touch targets, the swipe
   carousel with dots and faded edges, `100dvh`. `visit` is hidden with
   `@media (hover: none) and (pointer: coarse)`.

Steps 7 and 8 are almost only new CSS. Each effect is its own small rule, so any of
them is easy to remove or simplify afterwards.

## Kept as they are

- view/layerToggles.js (`createToggle`, `connectCategoryToggles`, `connectClearButton`)
  and every toggle id
- Markers, routes, route label stacking, spot focus, all globe and data code
- `enterFirstPersonAt`, the walking keys and mouse look, the debug tools
- The `check(testName, isPassing)` test style; DOM building with `createElement`

## New for you (I explain each in one or two lines when it first appears)

- HTML: `<nav>`, `<article>`, `<fieldset>` + `<legend>`, `aria-expanded`
- CSS: `clamp()`, `text-transform`, inset `box-shadow`, `backdrop-filter`,
  `mask-image`, `transition`, `transform`, `clip-path`, `@keyframes`,
  `prefers-reduced-motion`, scroll-snap, `100dvh`, `(hover: none) and (pointer: coarse)`
- JS: `classList.add` / `remove` / `toggle`, `ResizeObserver`,
  `event.stopPropagation()`, `scrollIntoView`

## Not in this plan

Touch controls for walking, tilt on touch screens, moving the Moon aside while a card
is open, a controls hint for walking, any change to how markers or route lines look.

## Verification

1. Live Server (port 5500), DevTools device toolbar: 1440×900, 1366×768, 390×844 and
   844×390 (phone sideways).
2. Flow: layers → tick iron, titanium, ice → find sites → sites card opens with site 1
   selected → click card 3, then a marker on the Moon → visit → exit → the same card is
   still open → clear → no markers, no routes, empty sites card.
3. Early stop: clear, then find sites with nothing ticked → the message shows and
   fades, no old markers.
4. Phone size: swipe the carousel → the dots follow and the Moon flies to each site.
5. Less motion: DevTools → Rendering → emulate `prefers-reduced-motion` → nothing slides.
6. Console: every open, close, select, clear, visit and exit is logged.
7. tests/tests.html: all tests print PASS.
8. I take screenshots next to the mockup boards after steps 2, 4, 6, 8 and 9 and show
   them at the end.

## What changed while building

- `exit` does not fly back to the site. view/firstPerson.js saves the orbit around the
  site when the walk starts and restores it on exit, so the view is back at once.
- The slide uses `overflow: clip` on a `.shell-window` box plus `transform`, not
  `clip-path`: the same motion with one moving part.
- A selected site is centred with `scrollLeft` on the strip, not `scrollIntoView`,
  which can also scroll the boxes around the strip.
- `UI.statusFadeMs` joined `UI.statusVisibleMs`, so settings.js owns both times.
- The colour chip's mask has two gradients, not the mockup's three.

## After approval

1. Save this plan as `plan/ui/bottomDock.md`.
2. In `~/.claude/CLAUDE.md`, replace "Keep files small. If a file grows past roughly
   150 lines, suggest a split if it makes logical sense to do so." with "Split a file
   when it holds more than one job, not because it is long. A long file with one job
   is fine."
3. Do steps 1 to 9 in one run, without waiting between steps. No commits unless you
   ask for them.
