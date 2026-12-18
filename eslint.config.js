import js from '@eslint/js';
import globals from 'globals';

export default [
  {
    ignores: ['dist/**', '.ssr-tmp/**', 'node_modules/**', 'public/**']
  },
  js.configs.recommended,
  {
    files: ['scripts/**/*.mjs'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        ...globals.node
      }
    }
  }
];
