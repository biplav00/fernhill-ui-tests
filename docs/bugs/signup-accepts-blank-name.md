# Sign-up: a name made only of spaces is accepted

Draft, 2026-12-24.

## Environment

- Build/version: 1.1.0 (from `/health`)
- Platform: API, with curl
- User role: visitor
- Environment: local container, http://localhost:8080, all Lab defects off

## Steps to reproduce

1. Send `POST /api/auth/signup` with `{"name": "   ", "email": "<unused email>", "password": "New-password-1"}`.

## Expected result

The request is refused and no account is made. This is assumed: Name is a required field, but no written requirement covers spaces.

## Actual result

The answer is 201 and the account is made with the name `"   "`.

## Frequency

Checked once.

## Evidence

```
{"id":948,"email":"spaces-4cae23e1-ae5a-4f36-840b-c2822345a4ce@example.test","name":"   ","role":"customer","twoFactor":false} 201
```

## Severity

Minor: the header link to the account uses the name as its text, so this user's link should have no readable text (not checked in a browser).

## Notes

- `Name` in `server/routes/auth.ts` checks only the length. `PATCH /api/auth/me` uses the same rule.
- TC-048 covers this. Automate it when the bug is fixed.
