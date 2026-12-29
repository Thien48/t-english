import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { AGENTS, ROLES, blockReason, buildArgs, chooseAgent, chooseLevel, deviceProfile, parseResult, usedToday } from './dispatch.mjs'

test('limits follow the machine', () => {
  assert.equal(deviceProfile({ platform: 'darwin', cpu: 'Apple M2', cores: 8, memGb: 16 }).maxAgents, 2)
  assert.equal(deviceProfile({ platform: 'win32', cpu: 'Intel(R) Core(TM) i3-10100F', cores: 8, memGb: 16 }).maxAgents, 3)
  assert.equal(deviceProfile({ platform: 'win32', cpu: 'Intel(R) Core(TM) i3-10100F', cores: 8, memGb: 8 }).maxAgents, 2)
})

test('review goes to the other model and low budget shifts work', () => {
  const full = { claude: 100, codex: 100 }
  assert.equal(chooseAgent({ role: 'review', writer: 'codex', remaining: full }), 'claude')
  assert.equal(chooseAgent({ role: 'review', writer: 'claude', remaining: full }), 'codex')
  assert.equal(chooseAgent({ role: 'implement', remaining: full }), 'codex')
  assert.equal(chooseAgent({ role: 'verify', remaining: { claude: 1, codex: 100 } }), 'claude')
  assert.equal(chooseAgent({ role: 'implement', remaining: { claude: 100, codex: 0 } }), 'claude')
  assert.equal(chooseAgent({ role: 'research', remaining: { claude: 10, codex: 100 } }), 'codex')
})

test('every level names a model and effort for both agents, and STRICT is always hard', () => {
  const { levels } = JSON.parse(readFileSync(new URL('./dispatch.config.json', import.meta.url), 'utf8'))
  assert.deepEqual(Object.keys(levels), ['easy', 'normal', 'hard'])
  for (const level of Object.values(levels)) for (const agent of AGENTS) assert.ok(level[agent].model && level[agent].effort)
  assert.equal(chooseLevel({ level: 'easy', mode: 'STRICT' }), 'hard')
  assert.equal(chooseLevel({ level: 'easy', mode: 'FAST' }), 'easy')
  assert.equal(chooseLevel({ mode: 'STANDARD' }), 'normal')
})

test('runs are blocked by budget, machine size and a second writer', () => {
  const base = { role: 'research', running: [], maxAgents: 2, remaining: 1 }
  assert.equal(blockReason(base), null)
  assert.match(blockReason({ ...base, remaining: 0 }), /budget/)
  assert.match(blockReason({ ...base, running: [{}, {}] }), /at most 2/)
  assert.match(blockReason({ ...base, role: 'implement', running: [{ role: 'implement' }] }), /one writer/)
})

test('no role gets full access, and only implement can edit', () => {
  for (const agent of AGENTS) {
    for (const role of ROLES) {
      const build = () => buildArgs(agent, { role, effort: 'low', model: 'm', maxUsd: 1 })
      if (agent === 'codex' && role === 'verify') {
        assert.throws(build, /only on claude/)
        continue
      }
      const args = build()
      assert.ok(!args.some((arg) => /bypass|danger/i.test(arg)), `${agent} ${role}`)
      if (role === 'implement') continue
      if (role === 'verify') {
        const allowed = args[args.indexOf('--allowedTools') + 1].split(',')
        assert.ok(!allowed.some((tool) => /^(Edit|Write|NotebookEdit|Bash)$/.test(tool)))
        assert.match(args[args.indexOf('--disallowedTools') + 1], /Edit,Write,NotebookEdit/)
        continue
      }
      if (agent === 'codex') assert.equal(args[args.indexOf('--sandbox') + 1], 'read-only')
      else assert.equal(args[args.indexOf('--allowedTools') + 1], 'Read,Glob,Grep')
    }
  }
})

test('token use is read from both CLIs without cache reads', () => {
  const claude = parseResult('claude', JSON.stringify({ result: 'ok', usage: { input_tokens: 10, cache_creation_input_tokens: 5, cache_read_input_tokens: 999, output_tokens: 3 } }))
  assert.deepEqual([claude.ok, claude.tokens], [true, 18])
  const codex = parseResult('codex', [
    JSON.stringify({ type: 'item.completed', item: { type: 'agent_message', text: 'ok' } }),
    JSON.stringify({ type: 'turn.completed', usage: { input_tokens: 100, cached_input_tokens: 90, output_tokens: 4 } }),
  ].join('\n'))
  assert.deepEqual([codex.ok, codex.text, codex.tokens], [true, 'ok', 14])
  assert.equal(usedToday([{ agent: 'codex', day: 'a', tokens: 2 }, { agent: 'codex', day: 'b', tokens: 9 }], 'codex', 'a'), 2)
})
