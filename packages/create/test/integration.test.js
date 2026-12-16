import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const bin = fileURLToPath(new URL('../bin/index.js', import.meta.url))
const enabled = Boolean(process.env.VP_INTEGRATION)

const run = (command, args, cwd) =>
  execFileSync(command, args, { cwd, encoding: 'utf8', stdio: 'pipe' })

// Needs network and a global `vp`: VP_INTEGRATION=1 pnpm test:integration
for (const template of ['react-ts', 'vue-ts', 'svelte-ts']) {
  test(
    `vp create vite (${template}) + apply passes vp check and build`,
    { skip: !enabled && 'set VP_INTEGRATION=1', timeout: 300_000 },
    () => {
      const root = mkdtempSync(join(tmpdir(), 'froko-create-'))
      const app = join(root, 'app')

      try {
        run(
          'vp',
          [
            'create',
            'vite',
            '--no-interactive',
            '--no-git',
            '--no-hooks',
            '--no-agent',
            '--no-editor',
            '--package-manager',
            'pnpm',
            '--',
            'app',
            '--template',
            template,
          ],
          root,
        )

        run('node', [bin, app, '--install'], root)
        run('vp', ['check', '--fix'], app)
        run('vp', ['check'], app)
        run('vp', ['run', 'build'], app)

        const config = readFileSync(join(app, 'vite.config.ts'), 'utf8')
        assert.match(config, /@froko\/oxfmt-config/)
        assert.match(config, /mergeConfig\(oxlintConfig/)
      } finally {
        rmSync(root, { recursive: true, force: true })
      }
    },
  )
}
