// The game as a nano app `games.last-orders`: one pod, `last-orders` (a `games.last-orders.Game`). Its view calls `record` when a game ends; `record` publishes
// `scored`, which anything in the host can listen to or pipe on (a leaderboard, a log).
import { Nano, Schema } from '@pritzlaff/nano-core'
import { Type } from 'typebox'

export const Scored = Schema.define(Type.Object({
  pub: Type.Union([Type.Literal('miners'), Type.Literal('veecee')]),
  difficulty: Type.Union([Type.Literal('easy'), Type.Literal('normal'), Type.Literal('hard')]),
  score: Type.Integer({ minimum: 0 }),
  round: Type.Integer({ minimum: 1 }),
}), 'Scored')

export const game = Nano.create('games.last-orders.Game')
  .emit('scored', Scored)   // no source: published by record
  .action('record', Scored, Scored, async (s, ctx) => {
    await ctx.publish('scored', s)
    return s
  })

// Namespaced, and the pod not just `game`, so it loads beside other games (e.g. pump-track) in one host.
export const NS = 'games.last-orders'
export const app = Nano.app(NS).use({ 'last-orders': game })

/** The built dist/nano.json: the app's deployment, its module (NS) at `module`. */
export const nanoJson = (module = './module.js') => ({ ...structuredClone(app.deployment), modules: { [NS]: module } })
