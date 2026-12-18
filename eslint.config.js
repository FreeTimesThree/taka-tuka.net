// Only style rules that are not a matter of taste for the project.
export default [
  { files: ['**/*.js'], languageOptions: { ecmaVersion: 'latest', sourceType: 'module' }, rules: { curly: ['error', 'all'], 'block-spacing': ['error', 'always'] } },
  { ignores: ['dist/', 'node_modules/', 'docs/'] },
];
