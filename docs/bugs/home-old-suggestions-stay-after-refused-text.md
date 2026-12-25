# Home: old suggestions stay when the shop refuses the new search text

Draft, 2026-12-25.

## Environment

- Build/version: 1.1.0 (from `/health`)
- Platform: headless Chromium. Firefox and WebKit not checked
- User role: visitor
- Environment: local container, http://localhost:8080, all Lab defects off

## Steps to reproduce

1. Open `/`.
2. Type `ham` in Search products and wait for the suggestions.
3. Replace the text with `hammer` followed by 100 letters `x`.

## Expected result

The old suggestions disappear, because they do not match the text. Confirmed by the project owner on 2026-12-25.

## Actual result

The request for suggestions gets a 400 and the eight suggestions for `ham` stay on screen.

## Frequency

5 of 5.

## Evidence

`GET /api/products/suggest` accepts at most 100 characters. The answer was 400 and the list still held the eight `ham` products each time.

## Severity

Minor: needs unusually long text.

## Notes

- `SearchBox` in `web/components/search.tsx` returns early when a request fails and keeps the old list. Any failed request, such as a lost connection, should do the same (a guess, not checked).
- TC-118 covers this. Automate it when the bug is fixed.
