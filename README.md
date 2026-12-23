# Classic Solitaire · 30 Endgames

Playable browser demo with Classic Game, Daily Challenge and 30 fixed endgame challenges. Randomly plays one of 10 victory animations after a win, preserving the current card artwork. The external preview keeps New Player Flow, Phone/Duo and Next Animation available together. Includes the Christmas and original blue themes, English onboarding, saved browser progress, hint and undo.

Tap/click a card to move it to a legal position, or drag a card/valid run with a mouse or touchscreen. The existing Tap to Move preference controls automatic tapping; dragging remains available.

- Full-screen game: https://lancelot0222.github.io/zhipai/game.html
- Phone/Duo preview: https://lancelot0222.github.io/zhipai/

## Deployment

GitHub Pages uses `.github/workflows/deploy-pages.yml`. The root HTML/CSS/modules and levels.json are the website source. The `site-assets-*.zip` archives preserve the complete asset directory structure and stay below GitHub's browser upload limit. The workflow extracts them into the published artifact; the archives and repository-only files are not published.

For a local copy, extract each asset archive into this directory and serve the folder with a static HTTP server. Progress stays in the current browser. No APK, testing screenshots or temporary QA pages are part of the website.
