# Last Orders Game

A tapper-style bar game, as a web component (`<last-orders-game>`) and a [nano](https://aaronp.github.io/nano/) app.

```sh
make dev     # play it at http://localhost:3000, with hot reload
make test
make build   # dist/: the site, module.js and nano.json
make serve   # build, then serve dist/ as GitHub Pages would
```

- `src/game-core.js`: the rules, pure. `src/last-orders-game.js`: the element. It fires `score` and `gameover`
  (detail `{ pub, difficulty, score, round }`, plus `best` on `gameover`). Its `difficulty` attribute (easy, normal, hard) sets the starting choice.
- `src/pod.ts`: the `lastorders.Game` pod. Its `record` action publishes `scored`. `src/module.ts` is what nano
  imports: the provider and the view `<last-orders-nano>`, which records each finished game.
- `site/index.html`: the page around the game. **Install in nano** opens `https://aaronp.github.io/nano/?src=<this site>/nano.json`.
- `.github/workflows/pages.yml` publishes `dist/` on push to `main` (Settings → Pages → Source: GitHub Actions).
