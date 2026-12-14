// The game as a nano app: one pod, `lastorders.Game`. Its view calls `record` when a game ends; `record` publishes
// `scored`, which anything in the host can listen to or pipe on (a leaderboard, a log).
import { Nano, Schema } from '@pritzlaff/nano-core'
import { Type } from 'typebox'

export const Scored = Schema.define(Type.Object({
  pub: Type.Union([Type.Literal('miners'), Type.Literal('veecee')]),
  difficulty: Type.Union([Type.Literal('easy'), Type.Literal('normal'), Type.Literal('hard')]),
  score: Type.Integer({ minimum: 0 }),
  round: Type.Integer({ minimum: 1 }),
}), 'Scored')

export const game = Nano.create('lastorders.Game')
  .emit('scored', Scored)   // no source: published by record
  .action('record', Scored, Scored, async (s, ctx) => {
    await ctx.publish('scored', s)
    return s
  })

export const app = Nano.app('lastorders').use({ game })

/** The built dist/nano.json: the app's deployment, its module (`lastorders`) at `module`. */
export const nanoJson = (module = './module.js') => ({ ...structuredClone(app.deployment), modules: { lastorders: module } })
