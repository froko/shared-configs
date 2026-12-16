export class UnsupportedConfigError extends Error {}

const sections = [
  { key: 'fmt', name: 'oxfmtConfig', specifier: '@froko/oxfmt-config' },
  { key: 'lint', name: 'oxlintConfig', specifier: '@froko/oxlint-config' },
]

const skipLiteral = (source, index) => {
  const char = source[index]
  const next = source[index + 1]

  if (char === '/' && next === '/') {
    const end = source.indexOf('\n', index)
    return end === -1 ? source.length : end
  }
  if (char === '/' && next === '*') {
    const end = source.indexOf('*/', index + 2)
    return end === -1 ? source.length : end + 2
  }
  if (char === '"' || char === "'" || char === '`') {
    let i = index + 1
    while (i < source.length && source[i] !== char) {
      i += source[i] === '\\' ? 2 : 1
    }
    return i + 1
  }
  return index
}

const findClosingBrace = (source, open) => {
  let depth = 0
  for (let i = open; i < source.length;) {
    const skipped = skipLiteral(source, i)
    if (skipped !== i) {
      i = skipped
      continue
    }
    if (source[i] === '{') depth++
    if (source[i] === '}' && --depth === 0) return i
    i++
  }
  throw new UnsupportedConfigError('Unbalanced braces in vite.config')
}

const findConfigObject = (source) => {
  const match = /defineConfig\(\s*\{/.exec(source)
  if (!match) {
    throw new UnsupportedConfigError(
      'Expected `export default defineConfig({ ... })` with an object literal',
    )
  }
  const open = match.index + match[0].length - 1
  return { open, close: findClosingBrace(source, open) }
}

const findProperty = (source, { open, close }, key) => {
  let depth = 0
  for (let i = open; i < close;) {
    const skipped = skipLiteral(source, i)
    if (skipped !== i) {
      i = skipped
      continue
    }
    if (source[i] === '{' || source[i] === '[' || source[i] === '(') depth++
    if (source[i] === '}' || source[i] === ']' || source[i] === ')') depth--
    if (depth === 1 && /[{,\s]/.test(source[i - 1] ?? '')) {
      const match = new RegExp(`^${key}\\s*:\\s*`).exec(source.slice(i))
      if (match) {
        const valueStart = i + match[0].length
        if (source[valueStart] !== '{') {
          throw new UnsupportedConfigError(
            `\`${key}\` is not an object literal, merge it by hand`,
          )
        }
        return {
          start: i,
          valueStart,
          valueEnd: findClosingBrace(source, valueStart) + 1,
        }
      }
    }
    i++
  }
  return null
}

const addVitePlusImport = (source, name) => {
  const pattern = /import\s*\{([^}]*)\}\s*from\s*(['"])vite-plus\2/
  const match = pattern.exec(source)
  if (!match) return `import { ${name} } from 'vite-plus'\n${source}`
  if (new RegExp(`\\b${name}\\b`).test(match[1])) return source

  const names = match[1]
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)
  return source.replace(
    pattern,
    `import { ${[...names, name].join(', ')} } from ${match[2]}vite-plus${match[2]}`,
  )
}

export const patchViteConfig = (input) => {
  let source = input
  const changes = []

  for (const { key, name, specifier } of sections) {
    if (source.includes(specifier)) continue

    const config = findConfigObject(source)
    const property = findProperty(source, config, key)

    if (!property) {
      source = `${source.slice(0, config.open + 1)}\n  ${key}: { ...${name} },${source.slice(config.open + 1)}`
    } else {
      const value = source.slice(property.valueStart, property.valueEnd)
      const replacement = /^\{\s*\}$/.test(value)
        ? `{ ...${name} }`
        : `mergeConfig(${name}, ${value})`
      source = `${source.slice(0, property.valueStart)}${replacement}${source.slice(property.valueEnd)}`
      if (replacement.startsWith('mergeConfig')) {
        source = addVitePlusImport(source, 'mergeConfig')
      }
    }

    source = `import ${name} from '${specifier}'\n${source}`
    changes.push(`vite.config: use ${specifier} in \`${key}\``)
  }

  return { source, changes }
}

const isPattern = (line) => line.trim() !== '' && !line.trim().startsWith('#')

const normalize = (line) => line.trim().replace(/\/$/, '')

export const mergeGitignore = (existing, ours) => {
  const known = new Set(ours.split('\n').filter(isPattern).map(normalize))
  const extra = [
    ...new Set(
      existing
        .split('\n')
        .filter(isPattern)
        .filter((line) => !known.has(normalize(line)))
        .map((line) => line.trim()),
    ),
  ]

  return extra.length === 0
    ? ours
    : `${ours.trimEnd()}\n\n# Project-specific\n${extra.join('\n')}\n`
}

export const addDevDependencies = (packageJson, dependencies) => {
  const devDependencies = { ...packageJson.devDependencies }
  const added = []

  for (const [name, range] of Object.entries(dependencies)) {
    if (
      !(name in devDependencies) &&
      !(name in (packageJson.dependencies ?? {}))
    ) {
      devDependencies[name] = range
      added.push(name)
    }
  }

  return {
    packageJson: {
      ...packageJson,
      devDependencies: Object.fromEntries(
        Object.entries(devDependencies).sort(([a], [b]) => a.localeCompare(b)),
      ),
    },
    added,
  }
}
