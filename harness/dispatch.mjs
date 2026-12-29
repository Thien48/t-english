#!/usr/bin/env node
// Hands one task to Codex or Claude Code within this machine's limits and records the tokens used.
// The coordinator (.agents/skills/orchestrate) decides what to send; this script enforces the limits.
import { spawn, spawnSync } from 'node:child_process'
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const STATE = path.join(ROOT, 'tmp', 'dispatch') // gitignored, per machine
export const AGENTS = ['claude', 'codex']
export const ROLES = ['research', 'implement', 'review', 'verify']

/** Model inference runs in the cloud, so the GPU does not count; local checks (RAM, cores, heat) do. */
export function deviceProfile({ platform, cpu, cores, memGb }) {
  if (platform === 'darwin' && /Apple/.test(cpu)) {
    // Fanless Air and 16 GB or less: keep the load low. Larger Macs still keep one writer.
    return { name: 'mac-apple-silicon', maxAgents: memGb >= 24 ? 3 : 2, e2e: 'affected specs, desktop, --workers=1' }
  }
  const strong = cores >= 8 && memGb >= 15
  return { name: strong ? 'desktop' : 'small-desktop', maxAgents: strong ? 3 : 2, e2e: strong ? 'affected specs; full suite only when the user asks' : 'affected specs, --workers=1' }
}

export function usedToday(ledger, agent, day) {
  return ledger.filter((entry) => entry.agent === agent && entry.day === day).reduce((sum, entry) => sum + entry.tokens, 0)
}

/** Review goes to the other model than the writer; otherwise the preferred agent unless the other has much more budget left. */
export function chooseAgent({ role, writer, remaining }) {
  if (role === 'review' && writer) return writer === 'codex' ? 'claude' : 'codex'
  if (role === 'verify') return 'claude'
  const preferred = role === 'implement' ? 'codex' : 'claude'
  const other = preferred === 'codex' ? 'claude' : 'codex'
  return remaining[preferred] <= 0 || remaining[other] > remaining[preferred] * 2 ? other : preferred
}

/** Returns why a new run must not start, or null. */
export function blockReason({ role, running, maxAgents, remaining }) {
  if (remaining <= 0) return 'daily token budget used up'
  if (running.length >= maxAgents) return `this machine runs at most ${maxAgents} agents at once`
  if (role === 'implement' && running.some((run) => run.role === 'implement')) return 'one writer at a time in this working tree'
  return null
}

/** Difficulty picks the model and effort; STRICT work always gets the strongest pair. */
export function chooseLevel({ level = 'normal', mode }) {
  return mode === 'STRICT' ? 'hard' : level
}

export function buildArgs(agent, { role, effort, model, maxUsd }) {
  if (agent === 'codex') {
    // Tests write caches, so Codex could verify only with write access to the whole tree. Claude gets a list of check commands.
    if (role === 'verify') throw new Error('verify runs only on claude: Codex cannot run checks without write access')
    // workspace-write keeps .git read-only and the network off, so a worker cannot commit or push.
    return ['exec', '--json', '--sandbox', role === 'implement' ? 'workspace-write' : 'read-only', '-c', `model_reasoning_effort=${effort}`, '--disable', 'multi_agent', ...(model ? ['--model', model] : []), '-']
  }
  const read = ['Read', 'Glob', 'Grep']
  const checks = ['Bash(git status:*)', 'Bash(git diff:*)', 'Bash(npm test:*)', 'Bash(npm run lint:*)', 'Bash(npm run typecheck:*)']
  const allowed = role === 'implement' ? [...read, 'Edit', 'Write', ...checks] : role === 'verify' ? [...read, ...checks] : read
  const denied = ['Task', 'Bash(git commit:*)', 'Bash(git push:*)', 'Bash(git reset:*)', ...(role === 'implement' ? [] : ['Edit', 'Write', 'NotebookEdit'])]
  return ['-p', '--output-format', 'json', '--permission-mode', 'dontAsk', '--model', model, '--effort', effort, '--max-budget-usd', String(maxUsd), '--allowedTools', allowed.join(','), '--disallowedTools', denied.join(',')]
}

export function parseResult(agent, stdout) {
  if (agent === 'claude') {
    const data = JSON.parse(stdout)
    const u = data.usage ?? {}
    return { ok: !data.is_error, text: data.result ?? data.subtype ?? '', tokens: (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.output_tokens ?? 0), costUsd: data.total_cost_usd }
  }
  let text = ''
  let tokens = 0
  let ok = false
  for (const line of stdout.split('\n')) {
    if (!line.startsWith('{')) continue
    const event = JSON.parse(line)
    if (event.type === 'item.completed' && event.item?.type === 'agent_message') text = event.item.text
    if (event.type === 'turn.completed') {
      ok = true
      const u = event.usage ?? {}
      tokens += (u.input_tokens ?? 0) - (u.cached_input_tokens ?? 0) + (u.output_tokens ?? 0)
    }
    if (event.type === 'turn.failed') text = event.error?.message ?? text
  }
  return { ok, text, tokens }
}

function codexBinary() {
  if (process.env.CODEX_BIN) return process.env.CODEX_BIN
  if (spawnSync('codex', ['--version'], { shell: process.platform === 'win32' }).status === 0) return 'codex'
  // The VS Code ChatGPT extension ships the CLI without adding it to PATH.
  const extensions = path.join(os.homedir(), '.vscode', 'extensions')
  if (!existsSync(extensions)) return null
  const exe = process.platform === 'win32' ? 'codex.exe' : 'codex'
  for (const name of readdirSync(extensions).filter((entry) => entry.startsWith('openai.chatgpt-')).sort().reverse()) {
    const bin = path.join(extensions, name, 'bin')
    if (!existsSync(bin)) continue
    for (const target of readdirSync(bin)) {
      if (existsSync(path.join(bin, target, exe))) return path.join(bin, target, exe)
    }
  }
  return null
}

const day = () => new Date().toLocaleDateString('sv-SE')
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'))

function ledger() {
  const file = path.join(STATE, 'ledger.jsonl')
  return existsSync(file) ? readFileSync(file, 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line)) : []
}

function alive(pid) {
  try {
    process.kill(pid, 0)
    return true
  } catch (error) {
    return error.code === 'EPERM'
  }
}

function runningRuns() {
  const dir = path.join(STATE, 'running')
  if (!existsSync(dir)) return []
  return readdirSync(dir).flatMap((name) => {
    const file = path.join(dir, name)
    const run = readJson(file)
    if (alive(run.pid)) return [run]
    unlinkSync(file) // left behind by a killed run
    return []
  })
}

function status() {
  const config = readJson(path.join(ROOT, 'harness', 'dispatch.config.json'))
  const machine = { platform: process.platform, cpu: os.cpus()[0].model, cores: os.cpus().length, memGb: Math.round(os.totalmem() / 2 ** 30) }
  const entries = ledger()
  const usage = Object.fromEntries(AGENTS.map((agent) => [agent, usedToday(entries, agent, day())]))
  const remaining = Object.fromEntries(AGENTS.map((agent) => [agent, config.agents[agent].dailyTokenBudget - usage[agent]]))
  return { config, machine, profile: deviceProfile(machine), usage, remaining, running: runningRuns() }
}

function options(argv) {
  const out = { _: [] }
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--dry-run') out.dryRun = true
    else if (argv[i].startsWith('--')) out[argv[i].slice(2)] = argv[++i]
    else out._.push(argv[i])
  }
  return out
}

async function run(opts) {
  if (process.env.TENGLISH_WORKER) throw new Error('a worker cannot start other workers')
  const { config, profile, remaining, running } = status()
  const role = opts.role
  const mode = opts.mode ?? 'STANDARD'
  if (!ROLES.includes(role)) throw new Error(`--role must be one of ${ROLES.join(', ')}`)
  if (!['FAST', 'STANDARD', 'STRICT'].includes(mode)) throw new Error('--mode must be FAST, STANDARD or STRICT')
  const level = chooseLevel({ level: opts.level, mode })
  if (!Object.hasOwn(config.levels, level)) throw new Error(`--level must be one of ${Object.keys(config.levels).join(', ')}`)
  if (!opts.task || !existsSync(opts.task)) throw new Error('--task must name a prompt file')
  const agent = !opts.agent || opts.agent === 'auto' ? chooseAgent({ role, writer: opts.writer, remaining }) : opts.agent
  if (!AGENTS.includes(agent)) throw new Error(`--agent must be auto, ${AGENTS.join(' or ')}`)

  const blocked = blockReason({ role, running, maxAgents: profile.maxAgents, remaining: remaining[agent] })
  if (blocked) throw new Error(`not started (${agent}): ${blocked}`)

  const bin = agent === 'codex' ? codexBinary() : (process.env.CLAUDE_BIN ?? 'claude')
  if (!bin) throw new Error('Codex CLI not found; set CODEX_BIN')
  const { model, effort, maxUsd } = config.levels[level][agent]
  const args = buildArgs(agent, { role, model, effort, maxUsd })
  if (opts.dryRun) {
    console.log(JSON.stringify({ agent, role, mode, level, model, effort, bin, args, remaining, profile }, null, 2))
    return 0
  }

  const rules = `You are a worker in T-English; role: ${role}, task mode: ${mode}. Follow AGENTS.md, but do the task yourself: do not use the orchestrate skill or harness/dispatch.mjs. Never commit, push, deploy, reset, stash or run migrations. Do not edit harness/. Do not run e2e, build or server-integration checks; the coordinator runs them. ${role === 'implement' ? 'Change only the files the task lists, and preserve existing uncommitted edits.' : 'Do not change any file.'} Report concisely: what you did or found, commands with results, and what you skipped.\n\n`
  mkdirSync(path.join(STATE, 'running'), { recursive: true })
  const lock = path.join(STATE, 'running', `${process.pid}.json`)
  writeFileSync(lock, JSON.stringify({ pid: process.pid, agent, role }))
  try {
    const env = { ...process.env, TENGLISH_WORKER: '1' }
    delete env.CLAUDECODE // allow a nested Claude Code run
    // Windows installs Claude as a .cmd shim, which needs a shell; every argument here is free of quotes.
    const shell = process.platform === 'win32' && !bin.endsWith('.exe')
    const child = spawn(shell ? `"${bin}"` : bin, shell ? args.map((arg) => `"${arg}"`) : args, { cwd: ROOT, env, shell, stdio: ['pipe', 'pipe', 'pipe'], timeout: config.timeoutMinutes * 60_000 })
    let stdout = ''
    let stderr = ''
    child.stdout.setEncoding('utf8').on('data', (chunk) => { stdout += chunk })
    child.stderr.setEncoding('utf8').on('data', (chunk) => { stderr += chunk })
    child.stdin.end(rules + readFileSync(opts.task, 'utf8'))
    const code = await new Promise((resolve, reject) => child.on('error', reject).on('close', resolve))
    let result
    try {
      result = parseResult(agent, stdout)
    } catch {
      result = { ok: false, text: stdout.slice(-2000), tokens: 0 }
    }
    const ok = code === 0 && result.ok
    appendFileSync(path.join(STATE, 'ledger.jsonl'), `${JSON.stringify({ day: day(), agent, role, mode, level, model, effort, feature: opts.feature, tokens: result.tokens, costUsd: result.costUsd, ok })}\n`)
    console.log(`[${agent} ${role}, ${level}: ${model} ${effort}] ${ok ? 'done' : 'FAILED'}; ${result.tokens} tokens\n${result.text || stderr.slice(-2000)}`)
    return ok ? 0 : 1
  } finally {
    unlinkSync(lock)
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const opts = options(process.argv.slice(2))
  try {
    if (opts._[0] === 'status') {
      const { machine, profile, usage, remaining, running } = status()
      console.log(JSON.stringify({ machine, profile, usedToday: usage, remaining, running, codex: codexBinary() }, null, 2))
    } else if (opts._[0] === 'run') {
      process.exitCode = await run(opts)
    } else {
      console.log('Usage: node harness/dispatch.mjs status\n       node harness/dispatch.mjs run --role research|implement|review|verify --task <file> [--agent auto|claude|codex] [--writer claude|codex] [--level easy|normal|hard] [--mode FAST|STANDARD|STRICT] [--feature ID] [--dry-run]')
    }
  } catch (error) {
    console.error(error.message)
    process.exitCode = 2
  }
}
