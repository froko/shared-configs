import oxfmtConfig from '@froko/oxfmt-config'
import oxlintConfig from '@froko/oxlint-config'
import { defineConfig } from 'vite-plus'

export default defineConfig({
  fmt: { ...oxfmtConfig },
  lint: {
    ...oxlintConfig,
    jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
    rules: {
      ...oxlintConfig.rules,
      'vite-plus/prefer-vite-plus-imports': 'error',
    },
    options: { typeAware: true, typeCheck: true },
  },
})
