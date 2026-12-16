#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'

import {
  addDevDependencies,
  mergeGitignore,
  patchViteConfig,
  UnsupportedConfigError,
} from '../src/apply.js'

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    'dry-run': { type: 'boolean', default: false },
    install: { type: 'boolean', default: false },
    'no-dotfiles': { type: 'boolean', default: false },
    help: { type: 'boolean', short: 'h', default: false },
  },
})

if (values.help) {
  console.log(`Usage: create [dir] [options]

Applies froko's oxfmt/oxlint configs and dotfiles to an existing Vite+ project.

Options:
  --dry-run      Show what would change without writing
  --install      Run \`vp install\` afterwards
  --no-dotfiles  Leave .gitignore, .gitattributes and .editorconfig alone
  -h, --help     Show this help`)
  process.exit(0)
}

const read = (path) => readFileSync(path, 'utf8')
const template = (file) => new URL(`../templates/app/${file}`, import.meta.url)
const dir = resolve(positionals[0] ?? '.')
const log = []

const write = (path, content) => {
  if (!values['dry-run']) writeFileSync(path, content)
}

const fail = (message) => {
  console.error(`error: ${message}`)
  process.exit(1)
}

const packageJsonPath = join(dir, 'package.json')
if (!existsSync(packageJsonPath)) fail(`no package.json in ${dir}`)

const configFile = [
  'vite.config.ts',
  'vite.config.mts',
  'vite.config.js',
  'vite.config.mjs',
]
  .map((file) => join(dir, file))
  .find(existsSync)
if (!configFile) fail(`no vite.config.* in ${dir}. Is this a Vite+ project?`)

try {
  const { source, changes } = patchViteConfig(read(configFile))
  if (changes.length > 0) write(configFile, source)
  log.push(...changes)
} catch (error) {
  if (!(error instanceof UnsupportedConfigError)) throw error
  fail(`${error.message}. Nothing was changed.`)
}

const wanted = Object.fromEntries(
  Object.entries(
    JSON.parse(read(template('package.json'))).devDependencies,
  ).filter(([name]) => name.startsWith('@froko/')),
)
const { packageJson, added } = addDevDependencies(
  JSON.parse(read(packageJsonPath)),
  wanted,
)
if (added.length > 0) {
  write(packageJsonPath, `${JSON.stringify(packageJson, null, 2)}\n`)
  log.push(`package.json: add ${added.join(', ')}`)
}

if (!values['no-dotfiles']) {
  const dotfiles = {
    '.gitignore': '_gitignore',
    '.gitattributes': '.gitattributes',
    '.editorconfig': '.editorconfig',
  }

  for (const [target, source] of Object.entries(dotfiles)) {
    const path = join(dir, target)
    const ours = read(template(source))
    const current = existsSync(path) ? read(path) : undefined
    const next =
      target === '.gitignore' && current ? mergeGitignore(current, ours) : ours

    if (current !== next) {
      write(path, next)
      log.push(`${target}: ${current === undefined ? 'create' : 'update'}`)
    }
  }
}

console.log(
  log.length === 0
    ? 'Nothing to do.'
    : log.map((line) => `- ${line}`).join('\n'),
)

if (values['dry-run']) process.exit(0)

if (values.install && log.length > 0) {
  const result = spawnSync('vp', ['install'], {
    cwd: dir,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  })
  if (result.status !== 0) process.exit(result.status ?? 1)
} else if (log.length > 0) {
  console.log('\nNext: vp install && vp check --fix')
}
