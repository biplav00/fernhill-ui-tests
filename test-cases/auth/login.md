# Login test cases

Approved 2026-12-24. Tests: `tests/auth/login.spec.ts`. Steps start on `/login` unless stated.

| ID | Title | Priority | Level | Automate | Precondition | Steps | Expected result |
|---|---|---|---|---|---|---|---|
| TC-001 | User can log in with valid credentials | P0 | UI | Yes | Confirmed user | Enter email and password, click Log in | Logged in, on the home page |
| TC-002 | Login rejects a wrong password | P0 | UI | Yes | Confirmed user | Enter email and a wrong password, click Log in | Not logged in. "The email or password is wrong." |
| TC-003 | Login does not reveal that an email is unregistered | P1 | UI | Yes | None | Enter an unregistered email and any password, click Log in | Not logged in, same error as TC-002 |
| TC-004 | Login requires an email | P1 | UI | Yes | None | Enter only a password, click Log in | Submit is blocked, focus moves to Email |
| TC-005 | Login requires a password | P1 | UI | Yes | None | Enter only an email, click Log in | Submit is blocked, focus moves to Password |
| TC-006 | Login rejects a malformed email | P2 | UI | Yes | None | Enter `not-an-email` and a password, click Log in | Submit is blocked, focus moves to Email |
| TC-007 | User cannot log in before confirming their email | P1 | UI | Yes | Unconfirmed user | Enter valid credentials, click Log in | Not logged in. "Confirm your email address first. We sent you a link." |
| TC-008 | Login asks for a code when two-factor is on | P1 | UI | Yes | Two-factor user | Enter valid credentials, click Log in | Not logged in, "Two-factor code" field and "Enter the six-digit code from your authenticator app." show |
| TC-009 | User can log in with a valid two-factor code | P1 | UI | Yes | Two-factor user | Do TC-008, enter the current code, click Log in | Logged in |
| TC-010 | Login rejects a wrong two-factor code | P1 | UI | Yes | Two-factor user | Do TC-008, enter a wrong code, click Log in | Not logged in. "The code is wrong or was already used." |
| TC-011 | Login is blocked after 5 failed attempts | P1 | UI | Yes | Confirmed user | Submit a wrong password 5 times, then the correct one | Not logged in. "Too many attempts. Wait a minute and try again." |
| TC-012 | User can still log in after 4 failed attempts | P2 | UI | Yes | Confirmed user | Submit a wrong password 4 times, then the correct one | Logged in |
| TC-013 | User returns to the page they wanted after login | P1 | UI | Yes | Confirmed user, logged out | Open `/account`, click Log in on the page, log in | Account page shows |
| TC-014 | Login does not redirect to another website | P1 | UI | Yes | Confirmed user | Open `/login?next=https://example.com`, log in | Logged in, on the shop's home page |
| TC-015 | User stays logged in after a reload | P1 | UI | Yes | Confirmed user | Log in, reload | Still logged in |
| TC-016 | User can log out | P1 | UI | Yes | Confirmed user | Log in, click Log out, open `/account` | Header shows Log in, page shows "Log in first" |
| TC-017 | Login ignores capital letters in the email | P2 | UI | Yes | Confirmed user | Enter the email in capitals and the password, click Log in | Logged in |
| TC-018 | User can submit login with the Enter key | P2 | UI | Yes | Confirmed user | Enter credentials, press Enter | Logged in |
| TC-019 | Login shows an error when the server fails and can be tried again | P2 | UI | Yes | First login request returns a 500 error | Enter credentials, click Log in, click Log in again | First: not logged in, error shows. Second: logged in |
| TC-020 | A two-factor code cannot be used twice | P2 | API | Later | Two-factor user | Log in twice with the same code | Second login is rejected |
| TC-021 | Login replaces an existing session cookie | P1 | API | Later | Confirmed user | Send a login request with a made-up `sid` cookie | A new `sid` value is returned |
| TC-022 | API token login requires the two-factor code | P1 | API | Later | Two-factor user | POST `/api/auth/token` without a code | No token is returned |
| TC-023 | Login works again after the block ends | P2 | Manual | No: needs a real one-minute wait | User blocked as in TC-011 | Wait one minute, log in | Logged in |

Out of scope: sign-up, password reset, "Continue with Pretend ID", German and Arabic text, accessibility.
