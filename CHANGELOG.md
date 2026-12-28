# Changelog

## 2.0.0 — 2026-12-28

Ecosystem v2 foundation release: layered CSS, verified WCAG AA contrast across every palette and status pairing, `.woff2` self-hosted fonts, machine-readable `tokens.json`, cross-subdomain auth/OTP helpers, and shared Svelte 5 chrome, UI, and discussion primitives.

- **CSS `@layer` hygiene & standard `1rem = 16px` root (`css/semantic.css`, `css/foundations.css`, `css/longform.css`)**: `html` stays at `100%` (`16px`) while `body` sets `font-size: var(--text-base)` (`17px`) and `--measure-reading` (`40.375rem` / `646px`) + `--text-lg` (`1.25rem` / `20px`) preserve the exact Journal reading proportions without inflating Tailwind spacing/layout utilities. Base element defaults sit inside `@layer base` (with `font-synthesis: none` and `"liga" 0` on `h1–h4` and `.display`) and kit classes sit inside `@layer components`.
- **WCAG 2.1 AA contrast fixes & automated palette enforcement (`css/colors.css`, `css/palettes/`, `scripts/check-palettes.mjs`)**: `--fg-muted` resolves to `--ink-500` (`5.05:1` on `--paper`, `4.75:1` on `--paper-soft`); adds `--ochre-deep` / `--caution-deep` (`5.2:1` on `--paper`), `--on-caution` (`7.8:1` on `--caution`), `--moss-deep` / `--accent-calm-deep` (`5.8:1`), `--on-positive`, and `--on-negative`. `npm run check` now mathematically verifies 19 contrast pairings on every palette.
- **Self-hosted `.woff2` webfonts (`fonts/*.woff2`) & `tokens.json`**: All 11 self-hosted font cuts ship as compressed `.woff2` (62% smaller: `3.5 MB → 1.3 MB`) alongside `.ttf` fallbacks for headless renderers. `tokens.json` exports all foundations, named colors, and `institute` palette slots, verified in CI by `scripts/check-tokens.mjs`.
- **Chart frames, asymmetric marginalia, and PWA safe-area utilities**: Adds `.chart-frame-card`, `.chart-frame-portrait`, `.chart-frame-square`, and `.chart-frame-email` to `css/charts.css`; adds `.lf-grid`, `.lf-aside` (`>= 75rem` right-margin column), and `#p-*` `:target` warm highlight fade to `css/longform.css`; expands `css/tailwind.css` `@theme inline` and adds `.pt-safe`/`.pb-safe`/`.pl-safe`/`.pr-safe` utilities.
- **New subpaths (`@artificiality/design-kit/{auth,chrome,ui,discussion}`)**:
  - `./auth`: `cookieDomainForHost`, `supabaseCookieOptions` (`.artificialityinstitute.org` SSO cookie sharing), `safeNextPath`, `normalizeOtpCode`, `isValidOtpCode` (6–8 digits), `buildConfirmLink`, and `parseConfirmParams`.
  - `./chrome`: `FontPreloads`, `Monogram`, `Wordmark`, `SiteHeader`, `MinimalInstituteHeader`, `SiteFooter`, `UniversalSearchModal` (`Cmd+K`), and `OtpSignInCard`.
  - `./ui`: `Button`, `Field`, `Dialog`, `PopoverMenu`, `CitationCard`, `Plate` (deterministic seeded SVG specimen plate), `SentenceSetting`, `RecordRow`, `ReceiptLine`, `RelationshipRow`, `DecisionCard`, and `BatchCommitBar`.
  - `./discussion`: `safeDiscussionHref`, `parseDiscussionBody` (zero-HTML AST), `UnreadDivider`, `LinkCard`, `PostCard`, `Composer` (JPEG resize + required inline `alt`-text input), `ConversationList`, and `ThreadView`.

## 1.5.1 — 2026-12-25

The chart style guide only; no stylesheet changes and nothing drawn changes because of the kit.

- **`docs/charts.md`, rule 5, says where a line's value axis starts** (Dave, 2026-12-24: "the y axis min/max is creating more dramatic charts than we should be creating"). The guide said only "Bars start at zero; lines may not". It now says a picture must not make a change look larger than it is: a line of a share, a count, a rate or money starts at zero whenever the data would still fill a quarter of the chart's height, an axis is cut to the data only when the values are closer together than that, and a score's axis runs its whole scale. "Choosing the form" gains a row for one measure read twice: two dots joined by a dashed line. Both are drawn by the `present` package from its version 0.7.0.

## 1.5.0 — 2026-12-12

The app shell, for signed-in sites a person moves around in. Written for the community site.

- **`css/shell.css`** (loaded by `kit.css`): a frame with a list of places down the left on a wide screen and the same list as one menu at the top on a phone (`.shell`, `.shell-side`, `.shell-menu`, `.shell-main`), and the list itself (`.nav-list`, `.nav-group`, `.nav-name`, `.nav-n` for a count of what is new, `.nav-more` for places folded away). `CLAUDE.md` has the markup and the rules.
- Nothing existing changes. The new classes are opt-in.

## 1.4.0 — 2026-11-25

For the chart forms added to the `present` package in its version 0.5.0. Nothing drawn today changes.

- **Chart roles for a map's classes**: `--chart-seq-1` to `--chart-seq-5` in `css/charts.css`, light to dark, pointing at the palette's `--seq-1` to `--seq-5`. A palette that fills the `seq-*` slots re-colours every map.
- **The chart style guide (`docs/charts.md`) names the newer forms**: the table with in-cell bars, paired dots, the scatter, the tile map, the timeline and the flow each have a row in "Choosing the form", and a paragraph says when to draw a range around a value and what it means for the headline. The colour section says how a map uses the ramp and marks the subject.

## 1.3.0 — 2026-11-19

Two changes from the Journal's layout review, both chosen by looking at real pages side by side.

- **The small label is one size up: 11px, from 10px.** `.label`, the browse bar's menu labels (`.browse-label`) and table headers inside `.longform`. The colour is unchanged. 10px was hard to read on a phone. A project that wrote the label out by hand (`font-mono text-[10px] uppercase ...`) does not change until it uses `.label`; use the class, so the next change reaches everything.
- **A reading measure**: `--measure-reading` (38rem) and `.lf-measure`, the column a piece is read in. At the long-form size it gives about 66 characters a line; the 44rem column the Journal used gave about 74.
- Written down, not changed: on a page 1rem is 17px, because the kit sets the base size on `<html>`. The px in the type scale's comments are sizes at a 16px rem, so everything renders 6.25% larger than they say. The comparison kept the sizes as they render; `foundations.css` now says so.

## 1.2.0 — 2026-11-14

A long-form layer, for sites that are mostly reading.

- **`css/longform.css`** (loaded by `kit.css`): title and card sizes that follow the screen (`.lf-title`, `.lf-page-title`, `.lf-section-title`, `.lf-card-title`, `.lf-card-title-lg`), small text (`.lf-lede`, `.lf-summary`, `.lf-meta`, `.lf-flush`), quiet links and a button (`a.lf-quiet`, `a.lf-button`), and `.longform` for running text: lists, tables, and headings inside an essay at reading sizes. Moved here from the Journal, where it was written against real pieces at phone and wide-screen widths. Every value is a token or role already in the kit.
- **`css/browse.css`** (loaded by `kit.css`): the browse bar, for any page that lists a growing collection. One row of menus that narrow and order the list (`.browse`, `.browse-bar`, `.browse-menu`, `.browse-panel`), each menu's button showing what is chosen, with a clear link (`.browse-clear`) and a count (`.browse-count`). Written for the Commons's page of charts and adopted by the Journal's indexes, so both sites are browsed the same way. `CLAUDE.md` has the markup and the rules.
- Nothing existing changes. The base `h1` to `h4`, `p` and `a` styles are as they were; the new classes are opt-in.

## 1.1.0 — 2026-11-11

The chart look moves into the kit, so every project draws charts in one grammar.

- **Chart roles**, `css/charts.css` (loaded by `kit.css`): `--chart-emphasis`, `--chart-secondary`, `--chart-context` and the rest, pointing at palette slots, with the chart fonts, line weights and the headline and subtitle sizes per frame. Moved here from the Oregon AI Index, unchanged in value. They are declared wherever a palette or a mood is set, so a chart inside a `data-palette` region or on a dark slide follows it. Tailwind utilities for the colour roles (`fill-chart-emphasis`, `stroke-chart-grid`, …).
- **Chart style guide**, `docs/charts.md`: the grammar every chart follows, which form suits which message, the frames. Adapted from the Index's guide; what is particular to the Index stays there.
- The chart components themselves are not in the kit. They are the recipes in the Institute's `present` package, which names these roles.
- **Fixed: the display face dropped a letter.** Hedvig's "ff" ligature glyph is corrupt in the published files: "different" was set as "di f erent" and "staff" as "sta f" wherever ligatures were on. Headings with letter-spacing escaped it; other text in Hedvig did not. The kit's two Hedvig files now have that one ligature rule removed, so "ff" is two ordinary letters (`fonts/MODIFICATIONS.md`). Run `npx design-kit-install static` after bumping the kit to copy the corrected fonts. Projects that patched this in CSS can remove the patch.
- Changed: `--chart-grid` is now the border hairline (`var(--border)`), as the Index has drawn it; it was a softer mix. The chart furniture tokens (`--chart-grid`, `--chart-axis`, `--chart-label`, `--chart-annotation`) moved from `foundations.css` to `charts.css`; a project that imports the layers one by one adds `charts.css`.

## 1.0.0 — 2026-11-04

First release as a repository of its own, seeded from the kit copy in `oregon-ai-index/style/` (the Summit design-system zip).

- Split into layers: `foundations.css` (fonts, neutrals, type, spacing, radii, shadows, motion, layout, chart furniture), `colors.css` (named constants), `palettes/` (slots), `semantic.css` (roles, moods, base element styles), `tailwind.css` (`@theme inline`, no repeated hexes).
- All four font families self-hosted; the Google Fonts import is gone.
- Palette slots introduced: primary and variants, accents with their `on-` colors, status, an eight-step categorical series ramp, highlight/muted, sequential and diverging ramps (OKLab-interpolated). `institute` is the default; `_template.css` and `npm run check` keep palettes interchangeable.
- Slide moods (`data-mood`: paper, ink, primary, warm) for social frames and decks.
- Base element styles reference slots, so links and blockquotes follow the palette.
- `bin/install-assets.mjs` copies fonts and logos into a project's static folder; `preview/` is the living reference.

Next palette: `summit-2027`, once design delivers it (`docs/palette-brief.md`). The Summit 2026 palette is not being added; it is in the past.
