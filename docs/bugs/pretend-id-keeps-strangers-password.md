# Pretend ID: a stranger who signed up first keeps access to the owner's account

Draft, 2026-12-25.

## Environment

- Build/version: 1.1.0 (from `/health`)
- Platform: Chromium for the owner, API for the stranger
- User role: visitor
- Environment: local container, http://localhost:8080, all Lab defects off

## Steps to reproduce

1. As the stranger, sign up with the owner's email and your own password. Do not confirm the email.
2. As the owner, open `/login`, click "Continue with Pretend ID" and sign in with the same, verified email.
3. As the stranger, send `POST /api/auth/token` with the owner's email and the password from step 1.

## Expected result

The stranger's password stops working, because the stranger never proved that they own the email.

## Actual result

The stranger gets a token for the owner's account.

## Frequency

Checked once.

## Evidence

| Moment                  | Result                               |
| ----------------------- | ------------------------------------ |
| Stranger, before step 2 | 403, email not confirmed             |
| Owner, after step 2     | Logged in to account 1168            |
| Stranger, step 3        | 200, token for the same account 1168 |

## Severity

Critical: account takeover. The stranger only needs to know the email and sign up before the owner does.

## Notes

- In `findUser` in `server/routes/oauth.ts`, linking an account sets `confirmed = true` and keeps the old password.
- TC-087 covers this. Automate it when the bug is fixed.
