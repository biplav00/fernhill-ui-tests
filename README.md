# Fernhill UI tests

Playwright and TypeScript UI tests for Fernhill Hardware, a local practice shop.

## Setup

1. Start the shop from its own repo (see its README). It must answer at http://localhost:8080.
2. Install the dependencies and the browser:

   ```
   npm ci
   npx playwright install chromium
   ```

To test a shop at another address, set `BASE_URL`. Sign-up tests read emails from the shop's inbox at http://localhost:8025. Set `MAIL_URL` if it is elsewhere. They open the link from the email, which the shop always addresses to http://localhost:8080.

## Commands

| Task                 | Command                                        |
| -------------------- | ---------------------------------------------- |
| Run all tests        | `npx playwright test`                          |
| Run smoke tests      | `npx playwright test --grep @smoke`            |
| Run one file         | `npx playwright test tests/auth/login.spec.ts` |
| Open the last report | `npx playwright show-report`                   |
| Lint                 | `npx eslint tests src`                         |
| Format               | `npx prettier --write .`                       |
| Check types          | `npx tsc`                                      |

Tests create their own users and products through the shop's Lab API. The products are deleted after each test. The users stay until the Lab is reset, so only run the tests against a practice copy of the shop.

## Run with Docker

Every merge to `main` whose UI tests pass publishes the tests and their browser as `ghcr.io/biplav00/fernhill-ui-tests`, tagged `latest` and with the commit. On Linux, with the shop running:

```
docker run --rm --network host --ipc=host \
  -v "$PWD/playwright-report:/tests/playwright-report" \
  ghcr.io/biplav00/fernhill-ui-tests --grep @smoke
```

Anything after the image name goes to `npx playwright test`. The image is built for amd64 only.

## Test levels

Each `test.describe` has a tag for its shop area, such as `@auth`. P0 titles end with `@smoke`, P1 titles with `@regression`, and P2 titles have no tag.

| Level      | Tests                                          | Runs in CI                                                                     |
| ---------- | ---------------------------------------------- | ------------------------------------------------------------------------------ |
| Smoke      | `@smoke` (P0)                                  | Every pull request that is not docs-only, plus the tests the change can affect |
| Sanity     | `@smoke` and the chosen areas, such as `@auth` | By hand, with a list of areas                                                  |
| Regression | `@smoke` and `@regression` (P0 and P1)         | By hand                                                                        |
| Full       | Every test, including untagged P2 tests        | Every merge to `main`, and nightly against the newest shop code                |

On a pull request, a changed page object runs its area: `src/pages/auth/` runs `@auth`. Changed shared code runs every spec that imports it.

To start any level by hand, open Actions > UI tests > Run workflow. CI adds a machine for every 100 tests, up to 8.

## Layout

| Folder             | Contents                                                               |
| ------------------ | ---------------------------------------------------------------------- |
| `docs/test-cases/` | Test cases, by shop area                                               |
| `tests/`           | Spec files, by shop area                                               |
| `src/`             | Page objects, components, fixtures, API clients, test data and helpers |

Test names start with the ID of their test case, such as `TC-001`.

## Test cases

- [Login](docs/test-cases/auth/login.md)
- [Sign-up](docs/test-cases/auth/signup.md)
- [Two-factor setup](docs/test-cases/account/two-factor.md)
- [Pretend ID sign-in](docs/test-cases/auth/pretend-id.md)
- [Password reset](docs/test-cases/auth/password-reset.md)
- [Help](docs/test-cases/shop/help.md)
- [Home](docs/test-cases/shop/home.md)
