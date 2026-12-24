import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import { defineConfig, globalIgnores } from 'eslint/config';

/*
 * ESLint settings for the Cost Manager project.
 * Besides the recommended checks, the rules below enforce part of the
 * lecturer's JavaScript style guide, so the computer catches these
 * mistakes automatically.
 */
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    // The code runs in a browser and contains JSX
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      // Use const by default, let only when the value changes, never var
      'prefer-const': 'error',
      'no-var': 'error',
      // Always compare with === and !==
      eqeqeq: ['error', 'always'],
      // A semicolon at the end of every statement
      semi: ['error', 'always'],
      // Single quotes; backticks only for interpolation or multiline
      quotes: ['error', 'single', { avoidEscape: true }],
      // Single quotes also in JSX attributes, like variant='h6'
      'jsx-quotes': ['error', 'prefer-single'],
      // Lines must fit in the submission PDF without breaking
      'max-len': ['error', { code: 80 }],
    },
  },
]);
