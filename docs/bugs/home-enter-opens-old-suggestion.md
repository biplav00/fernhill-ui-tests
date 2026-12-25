# Home: Enter opens the old suggestion when more text was typed after picking it

Draft, 2026-12-25.

## Environment

- Build/version: 1.1.0 (from `/health`)
- Platform: headless Chromium. Firefox and WebKit not checked
- User role: visitor
- Environment: local container, http://localhost:8080, all Lab defects off

## Steps to reproduce

1. Open `/`.
2. Type `ham` in Search products and wait for the suggestions.
3. Press Down once.
4. Type `zzz` and press Enter at once, before the suggestions update.

## Expected result

`/shop` opens with a search for `hamzzz`. Confirmed by the project owner on 2026-12-25.

## Actual result

The page of the old suggestion opens (`/products/603`).

## Frequency

5 of 5, with the keys sent by a script.

## Evidence

The box held `hamzzz` when Enter was pressed, and the browser went to `/products/603`.

## Severity

Minor: only when Enter comes before the suggestions update. The page waits 150 ms before it asks for them.

## Notes

- `SearchBox` in `web/components/search.tsx` resets the picked suggestion only when new suggestions arrive, not when the text changes.
- TC-119 covers this. Automate it when the bug is fixed.
