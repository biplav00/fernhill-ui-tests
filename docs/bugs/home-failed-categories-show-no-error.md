# Home: Categories stays empty, with no error, when the categories fail to load

Draft, 2026-12-25.

## Environment

- Build/version: 1.1.0 (from `/health`)
- Platform: headless Chromium. Firefox and WebKit not checked
- User role: visitor
- Environment: local container, http://localhost:8080, all Lab defects off

## Steps to reproduce

1. Make `GET /api/categories` answer 500 in the browser, for example with Playwright's `page.route`.
2. Open `/`.

## Expected result

An error and a "Try again" button show, as they do when "New in" fails to load. Confirmed by the project owner on 2026-12-25.

## Actual result

The Categories heading shows with nothing under it. There is no error and no way to retry except to reload the page.

## Frequency

5 of 5.

## Evidence

Each time, the page had 0 category links, 0 alerts and 0 "Try again" buttons. "New in" still loaded.

## Severity

Minor: only after a failed request, and a reload or the Shop link works around it.

## Notes

- `Home` in `web/pages/home.tsx` uses the error of the product request but ignores the error of the category request.
- TC-133 covers this. Automate it when the bug is fixed.
