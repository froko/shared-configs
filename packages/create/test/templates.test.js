import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const read = (path) => readFileSync(`${root}${path}`, 'utf8')
const manifest = JSON.parse(read('package.json'))

const dotfiles = ['_gitignore', '.gitattributes', '.editorconfig']

for (const { name, template } of manifest.createConfig.templates) {
  test(`${name}: template directory exists`, () => {
    assert.ok(existsSync(`${root}${template}`))
  })

  test(`${name}: includes dotfiles`, () => {
    for (const file of dotfiles) {
      assert.ok(existsSync(`${root}${template}/${file}`), file)
    }
  })

  test(`${name}: wires up oxfmt and oxlint configs`, () => {
    const { devDependencies } = JSON.parse(read(`${template}/package.json`))
    assert.ok(devDependencies['@froko/oxfmt-config'])
    assert.ok(devDependencies['@froko/oxlint-config'])
    assert.equal(devDependencies['vite-plus'], 'latest')

    const config = read(`${template}/vite.config.ts`)
    assert.match(config, /from '@froko\/oxfmt-config'/)
    assert.match(config, /from '@froko\/oxlint-config'/)
  })
}

test('templates pin the current oxfmt and oxlint configs', () => {
  for (const name of ['oxfmt-config', 'oxlint-config']) {
    const { version } = JSON.parse(read(`../${name}/package.json`))

    for (const { template } of manifest.createConfig.templates) {
      const { devDependencies } = JSON.parse(read(`${template}/package.json`))
      assert.equal(devDependencies[`@froko/${name}`], version, name)
    }
  }
})

test('published tarball contains the dotfiles', () => {
  const [{ files }] = JSON.parse(
    execFileSync('npm', ['pack', '--dry-run', '--json'], {
      cwd: root,
      encoding: 'utf8',
      shell: process.platform === 'win32',
    }),
  )
  const paths = files.map((file) => file.path)

  for (const { template } of manifest.createConfig.templates) {
    for (const file of dotfiles) {
      assert.ok(paths.includes(`${template.slice(2)}/${file}`), file)
    }
  }
})

test('npm publish keeps the bin entry', () => {
  const { stderr } = spawnSync(
    'npm',
    ['publish', '--dry-run', '--access', 'public'],
    {
      cwd: root,
      encoding: 'utf8',
      shell: process.platform === 'win32',
    },
  )

  assert.doesNotMatch(stderr, /"bin/, 'npm dropped or rewrote the bin field')
})
