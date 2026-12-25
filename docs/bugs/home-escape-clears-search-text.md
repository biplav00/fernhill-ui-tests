# Home: Escape clears the search text when it closes the suggestions

Draft, 2026-12-25.

## Environment

- Build/version: 1.1.0 (from `/health`)
- Platform: headless Chromium. Firefox and WebKit not checked
- User role: visitor
- Environment: local container, http://localhost:8080, all Lab defects off

## Steps to reproduce

1. Open `/`.
2. Type `ham` in Search products and wait for the suggestions.
3. Press Escape once.

## Expected result

The suggestions close and `ham` stays in the box, as approved in TC-114.

## Actual result

The suggestions close and the box is empty.

## Frequency

Every time: 5 of 5 in a script, and every run of the TC-114 test.

## Evidence

From the TC-114 test, which was taken out until the bug is fixed:

```
Locator:  getByRole('main').getByLabel('Search products')
Expected: "ham"
Received: ""
```

## Severity

Minor: the visitor must type the text again.

## Notes

- Likely cause (a guess): the box is an `input` of type `search`, which Chromium clears on Escape by itself, and `onKeyDown` in `web/components/search.tsx` does not stop that.
- TC-114 covers this. Automate it when the bug is fixed.
