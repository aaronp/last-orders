import { expect, test } from 'bun:test'
import { $ } from 'bun'
import { join } from 'node:path'
import { createGame, step } from '../src/game-core.js'
import { game } from '../src/pod.ts'

const root = join(import.meta.dir, '..')

// A bot that serves whoever is walking: same seed, same game; pouring scores; the game ends.
function play(seed: number) {
  let g = createGame({ themeId: 'miners', seed, speed: 1 })
  for (let i = 0; i < 20000 && g.phase !== 'over'; i++) {
    const target = g.patrons.find((p: { mode: string }) => p.mode === 'walk')
    const actions = !target ? [] : target.row !== g.row ? ['down'] : i % 6 === 0 ? ['pour'] : []
    g = step(g, { dt: 0.05, actions })
  }
  return g
}

test('the core is deterministic, scores and ends', () => {
  const a = play(1630)
  expect(play(1630)).toEqual(a)
  expect(a.phase).toBe('over')
  expect(a.score).toBeGreaterThan(0)
})

test('clearing the last round wins; the clock stops at the end', () => {
  const g = createGame({ themeId: 'miners', seed: 1, speed: 1 })
  expect(step({ ...g, level: 4, phase: 'clear', phaseT: 0.01 }, { dt: 0.05, actions: [] })).toMatchObject({ phase: 'ready', level: 5 })
  const won = step({ ...g, level: 5, phase: 'clear', phaseT: 0.01, time: 10 }, { dt: 0.05, actions: [] })
  expect(won).toMatchObject({ phase: 'won', time: 10.05 })
  expect(step(won, { dt: 0.05, actions: ['pour', 'down'] })).toBe(won)
})

test('record publishes scored', async () => {
  const client = await game.deploy()
  const heard = client.scored()[Symbol.asyncIterator]()
  const next = heard.next()
  const s = { pub: 'veecee' as const, difficulty: 'hard' as const, score: 450, round: 2 }
  expect(await client.record(s)).toEqual(s)
  expect((await next).value).toEqual(s)
  await expect(client.record({ ...s, score: -1 })).rejects.toThrow(/invalid-input/)
})

test('the build: module.js leaves nano-core bare, nano.json names it', async () => {
  await $`bun scripts/build.ts`.cwd(root).quiet()
  expect(await Bun.file(join(root, 'dist/module.js')).text()).toMatch(/from"@pritzlaff\/nano-core"/)
  expect((await Bun.file(join(root, 'dist/nano.json')).json()).modules).toEqual({ 'games.last-orders': './module.js' })
  for (const page of ['index.html', 'miners/index.html', 'veecee/index.html']) expect(await Bun.file(join(root, 'dist', page)).exists()).toBe(true)
}, 30000)
