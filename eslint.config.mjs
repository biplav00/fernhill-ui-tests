// Install: npm i -D eslint eslint-plugin-playwright @typescript-eslint/parser
// Use: copy this file to your project as eslint.config.mjs
import playwright from 'eslint-plugin-playwright';
import tsParser from '@typescript-eslint/parser';

export default [
  {
    ...playwright.configs['flat/recommended'],
    files: ['tests/**/*.ts', 'src/**/*.ts'],
    languageOptions: { parser: tsParser },
    rules: {
      ...playwright.configs['flat/recommended'].rules,
      'playwright/no-wait-for-timeout': 'error',
      'playwright/no-focused-test': 'error',
      'playwright/no-skipped-test': 'warn',
      'playwright/missing-playwright-await': 'error',
      'playwright/no-conditional-in-test': 'error',
      'playwright/no-element-handle': 'error',
      'playwright/no-page-pause': 'error',
      'playwright/no-useless-not': 'error',
      'playwright/prefer-web-first-assertions': 'error',
      'playwright/expect-expect': 'error',
      'playwright/valid-title': 'error',
      'playwright/require-top-level-describe': 'error',
      'playwright/no-nth-methods': 'warn',
      'no-console': 'error',
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "Program > ExpressionStatement > CallExpression[callee.object.name='test'][callee.property.name='describe'][arguments.1.properties.0.key.name!='tag']",
          message: "Add the shop area as a tag, such as { tag: '@auth' }. CI uses it to pick tests.",
        },
        {
          selector: "CallExpression[callee.property.name='getByText']",
          message: 'Use getByRole, getByLabel or getByTestId. Check text with toHaveText.',
        },
        {
          selector: "CallExpression[callee.property.name='locator']",
          message: 'No CSS or XPath. Use getByRole, getByLabel or getByTestId.',
        },
        {
          selector: 'CallExpression[callee.property.name=/^is(Visible|Hidden|Enabled|Disabled|Checked|Editable)$/]',
          message: 'This checks once and does not wait. Use expect(locator) in the test.',
        },
      ],
    },
  },
];
