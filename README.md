# Fernhill UI tests

Playwright and TypeScript UI tests for Fernhill Hardware, a local practice shop.

## Setup

1. Start the shop from its own repo (see its README). It must answer at http://localhost:8080.
2. Install the dependencies and the browser:

   ```
   npm ci
   npx playwright install chromium
   ```

To test a shop at another address, set `BASE_URL`.

## Commands

| Task | Command |
|---|---|
| Run all tests | `npx playwright test` |
| Run smoke tests | `npx playwright test --grep @smoke` |
| Run one file | `npx playwright test tests/auth/login.spec.ts` |
| Open the last report | `npx playwright show-report` |
| Lint | `npx eslint tests src` |
| Check types | `npx tsc` |

Each test creates its own user through the shop's Lab API. These users stay until the Lab is reset, so only run the tests against a practice copy of the shop.

## Layout

| Folder | Contents |
|---|---|
| `docs/test-cases/` | Test cases, by shop area |
| `tests/` | Spec files, by shop area |
| `src/` | Page objects, components, fixtures, API clients, test data and helpers |

Test names start with the ID of their test case, such as `TC-001`.

## Test cases

- [Login](docs/test-cases/auth/login.md)
