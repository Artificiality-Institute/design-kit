# AGENTS.md — `@artificiality/design-kit`

Read [CLAUDE.md](./CLAUDE.md) and [README.md](./README.md) first for the kit's layer architecture, palette slots, chart style grammar (`docs/charts.md`), and release rules. In addition, enforce the ecosystem-wide guardrails below across this kit and every consuming Institute app.

## Non-Negotiable Frontend, Design System & Ecosystem Rules

1. **Install `@artificiality/design-kit` and `@artificiality/present` — Never Fork or Copy Styles.**
   - Never hardcode hex colors (`#...`), RGB values, or custom `@font-face` blocks in an app repository. Named brand hues belong solely in `css/colors.css`; components and apps reference palette slots or semantic roles (`var(--fg-1)`, `var(--bg)`, `var(--primary)`, `var(--border)`, `data-mood`, `data-palette`) or their `@theme` Tailwind utilities (`text-fg-1`, `bg-paper`, `border-border`).
   - Every new palette in `css/palettes/` must fill every slot in `_template.css` and pass `npm run check`.

2. **Typography & Editorial Integrity.**
   - **Hedvig Letters Serif (`--font-display`) is strictly weight `400`, upright (`normal`), with `"liga" 0`.** Never apply `font-bold`, `font-semibold`, `<strong>`, `italic`, or `<em>` inside Hedvig; for inline emphasis inside a display headline, switch the emphasized span to `font-serif italic` (`Literata`).
   - Never render text smaller than `11px` (`0.6875rem`) anywhere—including inside mobile SVG charts (`375px` viewport).
   - Verify WCAG 2.2 AA contrast (`>= 4.5:1` for normal text, `>= 3.0:1` for graphical marks and UI borders) on `--paper` (`#FAF8F2`) and all `[data-mood]` surfaces.

3. **Strict Svelte 5 Runes & Accessibility Discipline.**
   - Any Svelte components added to this kit (`v2.0+`) must use Svelte 5 runes exclusively (`$props`, `$state`, `$derived`, `$derived.by`, `{#snippet}` / `{@render}`). Legacy Svelte 4 syntax (`export let`, `$:`, `<slot>`, `createEventDispatcher`, `svelte/store` `writable`) is forbidden.
   - Interactive controls must be real `<button>`, `<a>`, or `<dialog>` elements with visible `:focus-visible` rings, Escape-to-close, and keyboard navigation.

4. **Verification Before Done.**
   - Run `npm run check` cleanly before opening or updating any pull request.
