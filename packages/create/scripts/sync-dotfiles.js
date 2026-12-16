import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const gistUser = 'froko'

const dotfiles = [
  {
    gist: '57762122631824cbe482463fd40dc5b0',
    file: '.gitignore',
    target: '_gitignore',
  },
  {
    gist: '9f1b9e009c07776b5d9e18bfec213f1f',
    file: '.gitattributes',
    target: '.gitattributes',
  },
  {
    gist: '077307202c35944d4be14da9947f80fe',
    file: '.editorconfig',
    target: '.editorconfig',
  },
]

const templates = ['app']

for (const { gist, file, target } of dotfiles) {
  const url = `https://gist.githubusercontent.com/${gistUser}/${gist}/raw/${file}`
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status}`)
  }
  const content = await response.text()

  for (const template of templates) {
    const directory = fileURLToPath(
      new URL(`../templates/${template}/`, import.meta.url),
    )
    await mkdir(directory, { recursive: true })
    await writeFile(`${directory}${target}`, content)
    console.log(`templates/${template}/${target} <- ${url}`)
  }
}
