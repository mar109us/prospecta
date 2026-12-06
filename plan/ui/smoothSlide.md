# Smooth slide for the layers card

## Problem

The layers card stuttered when it slid in and out. The sites card did not, and
switching between the two cards did not.

## Cause (measured in headless Brave, 5 December 2026)

- The shell's thin edge line was an `outline`.
- The browser redraws an outlined box completely on every frame while anything
  inside it animates. The shine on `find sites` never stops, so an open card was
  redrawn 60 times a second, also during the slide.
- The layers card is slow to redraw (17 buttons with 7 shadows each). The sites
  card is fast. So only the layers slide stuttered.

## Fix

style.css, `.shell`: draw the same 1px line with
`box-shadow: inset 0 0 0 1px var(--line);` instead of `outline` + `outline-offset`.
It takes no space either, and it looks the same (at most 2 of 255 difference per
pixel in a screenshot comparison).

Not chosen: removing the shine. The buttons would lose it, and any animation added
to a card later would bring the stutter back.

## Check

1. Open and close layers and sites a few times: both slide evenly.
2. The edge line around the card looks as before, also on a phone width.
3. DevTools → Rendering → "Paint flashing": with a card open, only the shine
   flashes, not the whole card.
