import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';
import boundaries from 'eslint-plugin-boundaries';

export default tseslint.config(
  { ignores: ['dist', 'node_modules', '.pnpm-store'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
      boundaries: boundaries,
    },
    settings: {
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: './tsconfig.json',
        },
      },
      'boundaries/elements': [
        { type: 'theme', pattern: 'src/theme/**/*', mode: 'full' },
        { type: 'lib', pattern: 'src/lib/**/*', mode: 'full' },
        { type: 'contracts', pattern: 'src/contracts/**/*', mode: 'full' },
        { type: 'ui', pattern: 'src/ui/**/*', mode: 'full' },
        { type: 'patterns', pattern: 'src/patterns/**/*', mode: 'full' },
        { type: 'data', pattern: 'src/data/**/*', mode: 'full' },
        { type: 'features', pattern: 'src/features/*', mode: 'folder', capture: ['featureName'] },
        { type: 'screens', pattern: 'src/screens/**/*', mode: 'full' },
        { type: 'app', pattern: 'src/app/**/*', mode: 'full' },
        { type: 'dev', pattern: 'src/dev/**/*', mode: 'full' },
      ],
      'boundaries/ignore': [
        '**/*.test.*',
        '**/*.spec.*',
        '**/__tests__/**/*',
        'src/test/**/*',
      ],
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      'boundaries/element-types': [
        'error',
        {
          default: 'disallow',
          message: 'Layer boundary violation: ${from.type} is not allowed to import ${target.type}',
          rules: [
            // theme, lib: cannot import from other src layers
            { from: 'theme', allow: ['theme'] },
            { from: 'lib', allow: ['lib'] },
            // contracts: cannot import from other src layers
            { from: 'contracts', allow: ['contracts'] },
            // ui: can import ui, theme, lib (cannot import patterns, features, data, screens, app)
            { from: 'ui', allow: ['ui', 'theme', 'lib'] },
            // patterns: can import patterns, ui, lib, theme (cannot import features, data, screens, app)
            { from: 'patterns', allow: ['patterns', 'ui', 'lib', 'theme'] },
            // data: can import data, contracts, lib (cannot import ui, patterns, features, screens, app)
            { from: 'data', allow: ['data', 'contracts', 'lib'] },
            // features/X: can import ui, patterns, data, contracts, lib, and own feature
            {
              from: 'features',
              allow: [
                'ui',
                'patterns',
                'data',
                'contracts',
                'lib',
                ['features', { featureName: '${from.featureName}' }],
              ],
            },
            // screens: can import features (public api), patterns, ui, lib, theme, screens (cannot import data directly)
            { from: 'screens', allow: ['screens', 'features', 'patterns', 'ui', 'lib', 'theme'] },
            // app: can import all
            { from: 'app', allow: ['*'] },
            // dev: can import all
            { from: 'dev', allow: ['*'] },
          ],
        },
      ],
      'boundaries/entry-point': [
        'error',
        {
          default: 'allow',
          rules: [
            {
              target: ['features'],
              disallow: ['*/**'],
              message:
                'Features can only be imported via their public API (features/<name>/index.ts). Deep imports are forbidden.',
            },
          ],
        },
      ],
    },
  },
  {
    // Cấm hex/rgb và arbitrary Tailwind values trong src/ui, patterns, features, screens
    files: [
      'src/ui/**/*.{ts,tsx}',
      'src/patterns/**/*.{ts,tsx}',
      'src/features/**/*.{ts,tsx}',
      'src/screens/**/*.{ts,tsx}',
    ],
    ignores: ['**/*.gallery.tsx', '**/*.test.{ts,tsx}', '**/__tests__/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Literal[value=/(#[0-9a-fA-F]{3,8}|rgba?\\(|hsla?\\()/i]',
          message:
            'Color hex/rgb literals are forbidden in components. Use semantic design tokens from theme/tokens.css.',
        },
        {
          selector: 'TemplateElement[value.raw=/(#[0-9a-fA-F]{3,8}|rgba?\\(|hsla?\\()/i]',
          message:
            'Color hex/rgb literals are forbidden in components. Use semantic design tokens from theme/tokens.css.',
        },
        {
          selector: 'Literal[value=/\\b[a-z0-9_-]+-\\[[^\\]]+\\]/i]',
          message:
            'Arbitrary Tailwind values (e.g. p-[13px]) are forbidden. Use design tokens.',
        },
        {
          selector: 'TemplateElement[value.raw=/\\b[a-z0-9_-]+-\\[[^\\]]+\\]/i]',
          message:
            'Arbitrary Tailwind values (e.g. p-[13px]) are forbidden in template strings.',
        },
      ],
    },
  }
);
