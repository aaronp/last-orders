# Last Orders Game

A tapper-style bar game, as a web component (`<last-orders-game>`) and a [nano](https://aaronp.github.io/nano/) app.

```sh
make dev     # play it at http://localhost:3000, with hot reload
make test
make build   # dist/: the site, module.js and nano.json
make serve   # build, then serve dist/ as GitHub Pages would
```

- `src/game-core.js`: the rules, pure. `src/last-orders-game.js`: the element. It fires `score` and `gameover`
  (detail `{ pub, difficulty, score, round }`, plus `best`, `won` and `seconds` on `gameover`). A night is the pub's five rounds; clear the last to win. Its `max` attribute (or the game's full-view button) fills the viewport, turned sideways on a portrait screen. The end card has a `leaderboard` slot for whatever the page puts there. Its `difficulty` attribute (easy, normal, hard) sets the starting choice; `pub="miners"` or `pub="veecee"` offers only that pub.
  It scales to its width (max 1120px, 14:9) and the screen's height; on a touch screen, swipe up/down to move one bar and tap to pour.
- `src/pod.ts`: the app `games.last-orders`, its one pod `last-orders` (a `games.last-orders.Game`). Its `record` action publishes `scored`. `src/module.ts` is what nano
  imports: the provider and the view `<last-orders-nano>`, which records each finished game.
- `site/index.html`: the page around the game; `site/miners/` and `site/veecee/` (served at `/miners/`, `/veecee/`) have one pub each. **Install in nano** opens `https://aaronp.github.io/nano/?src=<this site>/nano.json`.
- `.github/workflows/pages.yml` publishes `dist/` on push to `main` (Settings → Pages → Source: GitHub Actions).
