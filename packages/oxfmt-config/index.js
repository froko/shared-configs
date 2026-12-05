const config = {
  semi: false,
  singleQuote: true,
  bracketSameLine: true,
  printWidth: 80,
  sortImports: {
    order: 'asc',
    ignoreCase: true,
    newlinesBetween: true,
    partitionByNewline: false,
    partitionByComment: false,
    sortSideEffects: false,
  },
  overrides: [
    {
      files: ['*.md'],
      options: {
        proseWrap: 'always',
      },
    },
  ],
}

export default config
