// One lint config for the whole workspace (ADR-0013).
// The recommended sets need no type information. tsc checks types in each component.
import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/',
      '**/dist/',
      '**/test-results/',
      '**/playwright-report*/',
      'plan/',
      'ravintio-north-star/',
      '.claude/',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{js,mjs,ts}'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['src/canvas-web/**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['src/canvas-web/src/**/*.{ts,tsx}'],
    ...reactHooks.configs.flat.recommended,
  },
);
