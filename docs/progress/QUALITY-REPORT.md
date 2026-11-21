# Quality Report

**As of:** 21 November 2026  
**Scope:** M0.1 documentation/manifests, takeover, and public responsive captures.

## Validation results

| Check | Result |
|---|---|
| CSV parsing | PASS — all 14 CSV files parsed; row widths are consistent |
| UTF-8 BOM handling | PASS — 4 existing files contain BOMs and parse correctly with UTF-8-SIG; applicable Node readers strip BOM |
| Public capture manifest | PASS — 165 rows: 141 `CAPTURED`, 24 `PENDING`; captured IDs and evidence paths exist |
| Interns OS manifest | PASS — all 141 rows remain `PENDING` |
| Public route manifests | PASS — 45 / 45 static, 2 / 10 supplemental, and PUB-D01–PUB-D08 sampled |
| Desktop capture log | PASS — 111 entries; all referenced screenshots exist and are unique |
| Multiviewport capture log | PASS — 234 entries: 220 tablet/mobile images plus 14 desktop images for 7 additional dynamic samples |
| Screenshot verification | PASS — all 345 logged PNG signatures, expected dimensions, and SHA-256 values verified; 0 mismatches |
| Documentation links | PASS — no broken relative Markdown links under `docs` |
| Script syntax | PASS — responsive capture, desktop capture, updater, and evidence-summary scripts pass `node --check` |

## Capture quality and caveats

- All 55 public route samples have desktop screenshots. All 45 static routes, 2 auth routes, and 8 dynamic samples have tablet/mobile viewport and full-page captures. The eight other supplemental routes and dynamic profiles remain pending.
- The `/events` route recorded three failed requests while still producing rendered content. `/blog-shorts` is a short-video detail with one failed request; its actual video page rendered, but playback was not initiated.
- Eight of nine dynamic patterns have one sample each at all three viewports; profiles were not sampled. All authenticated Interns OS surfaces remain pending. No forms were submitted.
- `/startupthon` expands to 827px in its tablet full-page screenshot despite a `768px` viewport; the overflow is recorded in its metadata and has not been normalized.
- The capture log contains 14 distinct interaction states; the consent-declined state has both a viewport image and one additional full-page image.
- Public screenshot evidence does not establish permission to reuse downloaded or branded assets.

## Completion coverage

- Static desktop routes: 45 / 45 (100.0%).
- Supplemental desktop routes: 2 / 10 (20.0%).
- Public capture checklist: 141 / 165 (85.5%).
- Combined public + Interns OS checklist: 141 / 306 (46.1%).

These are coverage ratios, not overall project completion percentages. No weighted rubric has been defined.
