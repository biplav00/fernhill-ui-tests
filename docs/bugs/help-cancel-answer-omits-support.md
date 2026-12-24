# Help: the cancel answer names only admins when support staff can also cancel

Draft, 2026-12-24.

## Environment

- Build/version: 1.1.0 (from `/health`)
- Platform: Help text checked in Chromium, cancelling checked through the API
- User role: any visitor (Help), support (cancelling)
- Environment: local container, http://localhost:8080, all Lab defects off

## Steps to reproduce

1. Open `/help`.
2. Click "Can I cancel an order?" and read the answer.
3. Make a support user with `POST /api/lab/users` and `{"role": "support"}`.
4. Make a paid order with `POST /api/lab/orders`.
5. As the support user, send `PATCH /api/admin/orders/<id>` with `{"status": "cancelled"}`.

## Expected result

The answer matches who can cancel. The shop's README says support staff cancel orders.

## Actual result

The answer says "An admin can cancel an order until it ships." The support user's request returns 200 and the order is cancelled.

## Frequency

The text shows every time. The cancel request was checked once for each role.

## Evidence

| Role      | Result of cancelling a paid order |
| --------- | --------------------------------- |
| support   | 200, `cancelled` (order 206)      |
| admin     | 200, `cancelled` (order 207)      |
| warehouse | 403, `forbidden` (order 208)      |

## Severity

Trivial: wrong text only.

## Notes

- The text is in `web/pages/home.tsx`. The German and Arabic translations also name only an administrator.
- TC-025 checks the current text. When the text is fixed, update `src/data/help.ts`.
