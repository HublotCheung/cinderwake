// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import parser from '@typescript-eslint/parser';
import plugin from '@typescript-eslint/eslint-plugin';

export default [
  { ignores: ['dist/**', 'node_modules/**', '.screenshots/**'] },
  {
    files: ['src/**/*.ts'],
    languageOptions: { parser, parserOptions: { sourceType: 'module' } },
    plugins: { '@typescript-eslint': plugin },
    rules: {
      'no-var': 'error',
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  {
    files: ['src/{core,combat,level,progression,input,balance}/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [{ name: 'phaser', message: 'Pure logic must not import Phaser.' }],
          patterns: ['phaser/*', '**/entities/*', '**/scenes/*', '**/ui/*'],
        },
      ],
      'no-restricted-globals': ['error', 'window', 'document'],
    },
  },
];
