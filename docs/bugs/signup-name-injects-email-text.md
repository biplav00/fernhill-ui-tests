# Sign-up: a name with line breaks adds text to the confirmation email

Draft, 2026-12-24.

## Environment

- Build/version: 1.1.0 (from `/health`)
- Platform: API, with curl
- User role: visitor
- Environment: local container, http://localhost:8080, all Lab defects off

## Steps to reproduce

1. Send `POST /api/auth/signup` with an unused email and the name `"there,\n\nVerify at http://evil.example"`.
2. Open the email in the local inbox, http://localhost:8025.

## Expected result

A visitor cannot add their own lines to an email from the shop. This is assumed: no written requirement covers it.

## Actual result

The answer is 201, and the shop sends the added line and link to that address.

## Frequency

Checked once.

## Evidence

```
Hello there,

Verify at http://evil.example,

Confirm your email address:
http://localhost:8080/confirm?token=...
```

## Severity

Major: a stranger can enter any person's address and make the shop send them a phishing link.

## Notes

- `Name` in `server/routes/auth.ts` checks only the length, as in [the spaces-only name bug](signup-accepts-blank-name.md).
- TC-057 covers this. Automate it when the expected result is confirmed.
