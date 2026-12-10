/** @type {import('eslint').Linter.Config} */
module.exports = {
  root: true,
  extends: ['expo', 'prettier'],
  plugins: ['prettier'],
  rules: {
    'prettier/prettier': 'warn',
    // Catch empty catch blocks — the #1 issue in this codebase
    'no-empty': ['error', { allowEmptyCatch: false }],
    // Prevent unused variables from accumulating
    '@typescript-eslint/no-unused-vars': [
      'warn',
      { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
    ],
    // Require explicit return types on exported functions for safety
    '@typescript-eslint/explicit-function-return-type': 'off',
    // Allow console.error/warn but flag console.log
    'no-console': ['warn', { allow: ['warn', 'error'] }],
    // React Native specific
    'react/react-in-jsx-scope': 'off',
    'react/prop-types': 'off',
  },
  ignorePatterns: [
    'node_modules/',
    '.expo/',
    'dist/',
    'build/',
    'coverage/',
  ],
};
