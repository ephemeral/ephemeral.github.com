import globals from 'globals'
import react from 'eslint-plugin-react'

export default [
  {
    files: ['src/**/*.{js,jsx}', 'scripts/**/*.js', 'cloudflare/**/*.js', 'tests/**/*.js'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: globals.browser, parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { react },
    rules: { 'no-undef': 'error', 'no-unused-vars': ['warn', { varsIgnorePattern: '^React$' }], 'react/jsx-uses-vars': 'error', 'react/jsx-uses-react': 'error' },
  },
]
