const jsVersionActions = require('@nx/js/src/release/version-actions')

const JsVersionActions = jsVersionActions.default

const CREATE_PROJECT = '@froko/create'
const TEMPLATE_MANIFEST = 'packages/create/templates/app/package.json'
const PINNED_PROJECTS = ['@froko/oxfmt-config', '@froko/oxlint-config']

// The templates of `@froko/create` pin the oxfmt and oxlint configs. They are
// not workspace projects, so Nx does not update them. All packages are released
// as one fixed group, hence the new version of `@froko/create` is also the new
// version of the pinned packages.
class VersionActions extends JsVersionActions {
  async updateProjectVersion(tree, newVersion) {
    const logMessages = await super.updateProjectVersion(tree, newVersion)
    if (this.projectGraphNode.name !== CREATE_PROJECT) return logMessages

    const { projects, projectsRelationship } = this.releaseGroup
    const missing = PINNED_PROJECTS.filter((name) => !projects.includes(name))
    if (projectsRelationship !== 'fixed' || missing.length) {
      throw new Error(
        `${CREATE_PROJECT} pins ${PINNED_PROJECTS.join(', ')} to its own version, ` +
          'so they must be released together in a fixed release group',
      )
    }

    const manifest = JSON.parse(tree.read(TEMPLATE_MANIFEST, 'utf-8'))
    for (const name of PINNED_PROJECTS) {
      if (!manifest.devDependencies?.[name]) {
        throw new Error(
          `${name} is not a devDependency in ${TEMPLATE_MANIFEST}`,
        )
      }
      manifest.devDependencies[name] = newVersion
    }
    tree.write(TEMPLATE_MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`)

    return [
      ...logMessages,
      `✍️  ${PINNED_PROJECTS.join(' and ')} pinned to ${newVersion} in ${TEMPLATE_MANIFEST}`,
    ]
  }
}

module.exports = {
  default: VersionActions,
  afterAllProjectsVersioned: jsVersionActions.afterAllProjectsVersioned,
}
