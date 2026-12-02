# DESIGN-NOTES — Halden Arkitekter (demo, restrained)
Concept: "The drawing set" — every sheet moves from line to building (direction.md, R2 revision).
Tokens: paper #EBECE8, concrete #D9DBD5, ink #121212, graphite #5A5E5B, redline #A3321F, white #F4F4F1. Schibsted Grotesk Variable only.

## Round 1 — Overall 6.7 (D 6.5 / U 7.0 / C 6.5 / Ct 7.0 / Dev 7.5)
Works: plan → room → photo pin; section drawing; materials strip; clean metrics (0 errors, LCP 0.6s, CLS 0, 60fps).
Kills: concept only in one section; hero chrome clumsy (grey pause box, floating caption); VT double-exposes list through image; detail is a small modal card; text under transparent nav (1440 practice, 390 contact); interior + library photos off-brand; contact ends weak; 0 moments in last 4 viewports at 390.
Concept gate tripped (D, C < 7) → R2 bolder direction: survey-wipe hero, nav sheet index, full-sheet detail, closing dimension line.

## Round 2 — Overall 7.3 (D 7.3 / U 7.2 / C 7.3 / Ct 7.5 / Dev 8.0)
Landed: survey-wipe hero with mm dimension; nav sheet index + hide/show; full-sheet detail + next project; contact dimension line; practice granite; new library imagery. ambition 1.0 (1440) / 0.91 (390), caps none, gpu 59.6fps.
Open: 390 nav over hero on scroll; hero caption contrast on snow; 390 plan tiny; gap before featured; slow paragraph reveal; preload warning; A-101 interior mismatch.

## Round 3 — Overall 7.8 (D 7.8 / U 8.0 / C 7.6 / Ct 7.8 / Dev 8.3)
Verified: nav hides on any downward scroll; hero text p99 contrast ≥ 5.3; portrait-rotated plan at 390; paragraph reveal; 0 console warnings; flat-ceiling interior. Keyboard: Enter opens the sheet, focus stays in the dialog, Escape returns focus to the row.
Open (round 4): open on the cabin through the survey line; crop the laptop; gap before the pin; credit wrap; preview crop marks.

## Round 4 — Overall 7.96 (D 7.9 / U 8.2 / C 7.8 / Ct 7.8 / Dev 8.4)
Opening on the cabin through the survey line, laptop cropped, credits fixed, preview crop marks. Full sweep 1440/1366/390 + reduced motion + keyboard: Known failures 1-7 clear. Torn at 8.0, so I took the lower band. Round 5 targets half-drawn rest frames and the black first frame.

## Round 5 — 7.98 (builder): grey un-inked first frame, plan outer walls drawn whole on entry, time-based section drawing, statement reveal fixed.
## Round 6 — Overall 8.05 (D 8.0 / U 8.3 / C 7.9 / Ct 7.8 / Dev 8.4) — APPROVED by director
Director fixes in this round: the tablet band (768-1199) gave the practice paragraphs a ~130px measure and wrapped title blocks one word per line (src/style.css end: `.para` 5/13 single column, `.tb` 1/5, footer columns); the contact text reveal was scrubbed, so it could park mid-word at rest, and is now time-based (src/misc.js initContact).
Evidence: verify r6 0 errors, warnings and failed requests at all 4 widths, overlaps 0, axe 0, CLS 0, LCP ≤ 0.14s; ambition r6 1.0 / 0.91 moments per viewport, caps none, text under overlay 0, clipped text 0, boxed blocks 0; gpu-perf r6 PASS (Apple M4 Metal, 60/60/60fps, loader 86ms).
Open (non-blocking): at 390 one rest frame between the index and the plan is about 50% empty paper; the imagery is licensed Pexels stock (unified grade), not commissioned; the pause control drops aria-pressed and uses a visible text label (Play/Pause) instead.

## design-critic on round 6 — 7.5 DO NOT APPROVE (D 7.3 / U 7.8 / C 7.6 / Ct 7.5 / Dev 8.0)
My self-score was 0.55 high. Lesson: in a restrained build, "one grade" is not "one building language". A juror reads the architecture in the photos, and a turf cabin with a flag, a catalogue bungalow and a cottage don't belong to one practice. Other misses: the VT ghost (snapshot taken before the image decodes), granite used twice, `window.lenis` not exposed, Pause shown under reduced motion. Round 7 = critic's list (.design/qa/round-7/fixes.md).

## Round 7 — Overall 8.0 (D 8.0 / U 8.2 / C 7.9 / Ct 7.8 / Dev 8.4) — APPROVED by director, pending critic
All 7 critic fixes verified:
- New contemporary set (black-timber cabin opens; concrete box; flat-roof timber house in snow), with exposure normalised to mean L* 47.5-53.9 (exposure.txt).
- View Transitions use a single image after decode on open, close and next (vt/*.png at 150/300/450ms).
- The practice image is a new concrete corner (M-04); no photo serves two purposes.
- The survey label names what it measures ("6 080 mm, north wall, A-105").
- `window.lenis.scrollTo` is a function.
- Pause is hidden under reduced motion.
- The 390 scale bar has clearance.
Checks: verify r7 clean at 4 widths (0 squeezed text blocks); ambition r7 1.0 / 0.91 per viewport, 0 half-revealed, no caps; gpu-perf with the VT click PASS at 59.6fps.
Open: A-104 is still a vernacular boathouse (its copy matches it); one sparse 1440 rest frame between the index and the plan.

## design-critic on round 7 — 7.9 DO NOT APPROVE (D 7.8 / U 8.0 / C 7.8 / Ct 7.8 / Dev 8.2)
## Round 8 (cap) — Overall 8.0 (D 8.0 / U 8.2 / C 7.8 / Ct 7.9 / Dev 8.4) — APPROVED by director, pending critic
Fixed:
- "Next project" waits for the sheet to scroll to the top, then crossfades in place, so it never shows an empty frame.
- Close after Next primes the preview, so the morph lands on the right row (vt/*-0/100/250/450ms).
- A-104 is now a contemporary boathouse on a stone pier (copy re-typed to match).
- A-101 re-graded (p99 a* 13.0, top-band b* -11.4).
- Per-slide 390 crops show the gables.
- `#work` bottom padding cut.
Checks: verify r8 clean at 4 widths, run on the final build by the director; ambition 1.0 / 0.91 per viewport, no caps, 0 half-revealed; gpu-perf PASS 59.6fps.
Open: the A-101 exterior still reads cooler and more saturated than the rest of the set by eye, though it meets the numeric targets. The close morph is soft (upscaled snapshot) for about 150ms.

## design-critic on round 8 — 7.94 DO NOT APPROVE ("one fix from approval")
## Round 9 (authorised extra, narrow) — Overall 8.07 (D 8.1 / U 8.2 / C 7.9 / Ct 7.9 / Dev 8.4) — APPROVED by director, pending critic
Changes:
- A-101 exterior replaced (Pexels 7404306): a silvered timber box with a glass corner in snow, cropped to exclude three small figures. Mean L* 53.6; snow a* 0.6, b* 1.2.
- A-104 copy now says all-timber pier.
- Slide-0 preload plus a matching ink source set, so the grey cabin paints at 150ms at 1440 and 390 with one request.
QA, run by the director on the final build (dist 16:13:53; results 16:16:03, ambition 16:16:48, gpu-perf 16:17:09): verify clean at 4 widths; ambition 1.0 / 0.91 per viewport, no caps; gpu-perf PASS 59.6fps.
