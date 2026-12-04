# Story Design — Writer-owned visual identity

Writer defines each story's explicit visual identity. Codex V2 no longer selects a narrative preset from themeKey; that legacy field remains for backwards compatibility only.

- Palette: accent, accentSoft, background, panel, text, muted. Hex colors only; unset values use neutral defaults.
- Fonts: serif, sans, mono. Texture: none, grain, paper, scanlines. Ornament: section, diamond, star, none. Reader width: narrow, standard, wide.
- Selector: editorial, poster, split or minimal composition; alignment, image source, opacity, radius, description/metadata/logo visibility and action label.
- Advanced landing HTML/CSS is still supported in its existing isolated frame. It is not delivered to catalog or chapter endpoints.
- All changes are saved locally first; publishing is a separate action.
- Legacy works with no explicit colors now use neutral defaults. Review each publication, set desired explicit identity and republish. No existing HTML, CSS or manuscript is deleted.
- Rollout: deploy the Writer API first (projection is backward compatible), then Codex and Writer clients after CI, browser review and approval.
