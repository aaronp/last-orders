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

test('harder means groups coming in together, each at a pace of their own', () => {
  // Every arrival over a night's round 4, by difficulty: how many came in at once, and their paces.
  const arrivals = (difficulty: string) => {
    let g = { ...createGame({ themeId: 'veecee', seed: 7, speed: 1, difficulty }), level: 4, toSpawn: 200, phase: 'play' }
    const groups: number[] = [], paces: number[] = []
    for (let i = 0; i < 4000; i++) {
      const seen = new Set(g.patrons.map((p: { id: number }) => p.id))
      g = step({ ...g, patrons: [], mugs: [] }, { dt: 0.05, actions: [] }) // nobody stays: only arrivals are counted
      const fresh = g.patrons.filter((p: { id: number }) => !seen.has(p.id))
      if (fresh.length) {
        groups.push(fresh.length)
        expect(new Set(fresh.map((p: { row: number }) => p.row)).size).toBe(fresh.length) // one to a bar
        paces.push(...fresh.map((p: { pace: number }) => p.pace))
      }
    }
    return { biggest: Math.max(...groups), count: groups.length, spread: Math.max(...paces) - Math.min(...paces) }
  }
  const easy = arrivals('easy'), normal = arrivals('normal'), hard = arrivals('hard')
  expect([easy.biggest, normal.biggest, hard.biggest]).toEqual([1, 2, 4])
  expect(easy.spread).toBeLessThan(normal.spread)
  expect(normal.spread).toBeLessThan(hard.spread)
  expect(() => createGame({ themeId: 'miners', seed: 1, speed: 1, difficulty: 'brutal' })).toThrow(/difficulty/)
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
