# Story Design — Writer-owned visual identity

Writer defines each story's explicit visual identity. Codex V2 no longer selects a narrative preset from themeKey; that legacy field remains for backwards compatibility only.

- Palette: accent, accentSoft, background, panel, text, muted. Hex colors only; unset values use neutral defaults.
- Fonts: serif, sans, mono. Texture: none, grain, paper, scanlines. Ornament: section, diamond, star, none. Reader width: narrow, standard, wide.
- Selector: editorial, poster, split or minimal composition; alignment, image source, opacity, radius, description/metadata/logo visibility and action label.
- Advanced landing HTML/CSS is still supported in its existing isolated frame. It is not delivered to catalog or chapter endpoints.
- All changes are saved locally first; publishing is a separate action.
- Legacy works with no explicit colors now use neutral defaults. Review each publication, set desired explicit identity and republish. No existing HTML, CSS or manuscript is deleted.
- Rollout: deploy the Writer API first (projection is backward compatible), then Codex and Writer clients after CI, browser review and approval.

## Reader Design
Ficha → Reader Design: story-wide design or complete chapter override keyed by stable chapter ID. Settings: six independent colors, font family, font size, line height, paragraph spacing, width, rail position, drop cap, separator and optional HTML/CSS (20k characters each, one content slot, at most 20 overrides). Save locally and publish story metadata; chapter text and versions are not changed. Custom HTML/CSS is sandboxed; no scripts. Chapter endpoint projects only effective design; catalog and landing omit it. Legacy stories need no migration. Duplicating a story retains base reader design but resets chapter overrides.

Reader Design supports a third explicit mode: configurable reader + CSS, with stable reader class names, syntax-highlighted CSS editor, line numbers, indentation, example and selector reference. CSS is isolated in a frame and validated on publication; standard mode keeps its original rendering and ignores stored CSS. The landing CSS editor shares the same code editor.
