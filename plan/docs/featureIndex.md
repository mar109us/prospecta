# Feature index — `features.md`

## Context
The repo has 44 plan files and 49 commits but no single list of what was built and in which order. This adds one Markdown file that lists every feature, numbered in the order it was built. The order comes from git, not from the plan files, because the first 27 plans all entered git together in `ad778dd`, after the features they describe.

## Decisions (your answers)
- Columns: `#`, Feature, Description (one line), Plan (link), Commit (short hash + date).
- One row per plan file. A refinement plan is its own feature.
- Features built without a plan get a row too, with `—` in the Plan column.
- Small fix commits get no row. Their hash is added to the row of the feature they repaired.
- File: `features.md` in the repo root.

## Files
- `features.md` (new): the list.
- `plan/docs/featureIndex.md` (new): this plan, saved as your CLAUDE.md asks.

No code files change.

## Format
```
# Features

Numbered in the order each feature was built. Plans written before 2026-11-15 entered git together in `ad778dd`.

| #  | Feature          | Description                              | Plan                                             | Commit                                  |
|----|------------------|------------------------------------------|--------------------------------------------------|-----------------------------------------|
| 2  | Grey Moon sphere | Three.js sphere you can rotate and zoom  | [step1GreySphere](plan/globe/step1GreySphere.md) | `ac39cec` 2026-11-15, fix `3f38270`     |
| 28 | Docker setup     | Serve the app from a remote server       | —                                                | `202e4b7` 2026-11-15, fixes `7c5ba78` … |
```

## How the order is worked out
1. **Plans added after `ad778dd`** (17 files): use the commit that added the plan file. Already checked, each one arrived with its feature commit.
2. **Plans inside `ad778dd`** (27 files): read the plan's file list and find the commit that first added or changed those files (`git log --diff-filter=A`, `git show --stat`). Already checked examples:
   - `step2dOpacityCurve` → `7ec002c` (adds `easeIn`)
   - `step2fGpuSteps` → `800e340` (adds `steppedOpacityShader.js`)
   - `step3b`, `step4`, `step5` → `544dece` (`bd92d6b` only renames one file)
   - `step11SlopeLines`, `step12FlatAreas`, `settingsFile` → `e8dcd39` (dots toggle, flat toggle and `settings.js` all first appear there)
   - `findFlatAreas` → `494d854`, `driveRoutes` → `7262a1e`, `sunlightLayer` → `cabb419`, `renderCost` → `9bff50d`, `spotOrbit` → `33e5cbd`
3. **Several plans in one commit**: order by when the plan file was created (`stat -f %SB`). This agrees with the step numbers and also places plans that have no step number.
4. **No-plan features**: placed by their commit (smooth switch animation, zoom to best area, clickable icons, flatness weighting, label stack, docker, logo).
5. **Fix commits**: read the diff, attach the hash to the feature it touches (point light, camera/fov, docker and port fixes, seam rebake, served-dataset fixes).

Checked while building:
- `step2eSteppedOpacity` → `800e340`. `7ec002c` only holds the ease-in curve; the 5 steps first appear in `800e340`.
- `resourcePanelRestructure` → `d6a2c86`, not `b8e489b`. `partOf` and the merged `pyroxene.json` first appear in `d6a2c86`. `b8e489b` has no plan and got its own row ("Panel design pass").
- `bottomDock` and `smoothSlide` → `5802ad9`. `306a939` only deletes the old panel toggle, so it is listed on the `bottomDock` row.

## Two small choices I made (say if you disagree)
- `v1Plan.md` is the overall plan, not a feature. It still gets row 1, so every plan file has a row.
- `plan/docs/featureIndex.md` gets the last row, with "not committed yet" in the Commit column.

## Descriptions
Taken from each plan's Context section and shortened to one line. For no-plan rows, from the commit message and diff.

## Verification
- Every `plan/**/*.md` path appears exactly once in `features.md` (shell check).
- Every hash in `features.md` exists in git (`git cat-file -e`).
- All 49 commits are mentioned somewhere in the file; the check prints any that are missing (expected: none).
- Row dates never go backwards from top to bottom.
- Open `features.md` in the VS Code Markdown preview and click a few plan links.
