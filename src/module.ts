// The module a nano host imports (dist/module.js): the `games.last-orders` provider (default export) and its view.
// The view is <last-orders-game> plus a `target` setter: given the host's { app, runtime, pod }, it records each
// finished game on its pod, which publishes `scored`.
import type { Application, Interface } from '@pritzlaff/nano-core'
import { LastOrdersGame } from './last-orders-game.js'
import { app, game } from './pod.ts'

type Target = { app: Application; runtime: string; pod: string }
type Client = Interface.Type<typeof game.interface>

class HostedGame extends LastOrdersGame {
  #target?: Target
  client?: Client
  constructor() {
    super()
    this.addEventListener('gameover', (e) => {
      const { pub, difficulty, score, round } = (e as CustomEvent).detail
      this.client?.record({ pub, difficulty, score, round }).catch((err: unknown) => console.warn('last-orders: record failed', err))
    })
  }
  get target() { return this.#target }
  set target(t: Target | undefined) {
    this.#target = t
    try { this.client = t && t.app.runtime(t.runtime).get(game.interface, { pod: t.pod }) } catch { this.client = undefined }
  }
}

export default app.provider
export const views = { 'games.last-orders/game': 'last-orders-nano' }
if (!customElements.get('last-orders-nano')) customElements.define('last-orders-nano', HostedGame)
