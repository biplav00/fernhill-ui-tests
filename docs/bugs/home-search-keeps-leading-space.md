# Home: search finds nothing when a space comes before a product's full name

Draft, 2026-12-25.

## Environment

- Build/version: 1.1.0 (from `/health`)
- Platform: headless Chromium. Firefox and WebKit not checked
- User role: visitor
- Environment: local container, http://localhost:8080, all Lab defects off

## Steps to reproduce

1. Open `/`.
2. Type a space, then `Claw hammer, ash handle, small`, in Search products. The product is suggested.
3. Click Search.

## Expected result

The product is listed, as it is without the space. Confirmed by the project owner on 2026-12-25.

## Actual result

`/shop` shows "0 products".

## Frequency

5 of 5 search requests to the API. In the browser, a search for `hammer` with two spaces on each side also gave 0 products (checked once).

## Evidence

| Text sent to `GET /api/products?q=`  | Products |
| ------------------------------------ | -------- |
| `Claw hammer, ash handle, small`     | 1        |
| the same with a space before         | 0        |
| the same with a space after          | 1        |
| `Claw hammer` with one space before  | 25       |
| `Claw hammer` with two spaces before | 0        |

## Severity

Minor: easy to work around by removing the space.

## Notes

- `SearchBox` in `web/components/search.tsx` trims the text for suggestions but not for the search.
- One space before a short text can still match, because the same words follow a space in the description.
- TC-111 covers this. Automate it when the bug is fixed.
