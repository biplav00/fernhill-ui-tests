# Two-factor setup test cases

Approved 2026-12-25. Tests: `tests/account/two-factor.spec.ts`. Steps start on `/account`, logged in.

| ID     | Title                                                       | Priority | Level | Automate | Precondition                           | Steps                                           | Expected result                                                |
| ------ | ----------------------------------------------------------- | -------- | ----- | -------- | -------------------------------------- | ----------------------------------------------- | -------------------------------------------------------------- |
| TC-088 | User can turn on two-factor login                           | P1       | UI    | Yes      | Confirmed user                         | Click Set up, enter the code, log in again      | Shows as on, and login asks for a code                         |
| TC-089 | A wrong code does not turn on two-factor login              | P1       | UI    | Yes      | Setup started                          | Enter a wrong code, reload                      | "The code is wrong or was already used." Shows as off          |
| TC-090 | User can turn off two-factor login                          | P1       | UI    | Yes      | Two-factor user                        | Enter a new code, log in again                  | Shows as off, and login asks for no code                       |
| TC-091 | A wrong code does not turn off two-factor login             | P1       | UI    | Yes      | Two-factor user                        | Enter a wrong code, reload                      | Same error as TC-089. Shows as on                              |
| TC-092 | Unfinished setup leaves two-factor login off                | P2       | UI    | Yes      | Setup started                          | Reload                                          | Shows as off                                                   |
| TC-093 | Two-factor setup requires six digits                        | P2       | UI    | Yes      | Setup started                          | Enter 5 digits                                  | Submit is blocked, focus moves to the code                     |
| TC-094 | Two-factor setup is refused when it is already on           | P2       | API   | Yes      | Two-factor user                        | POST `/api/auth/2fa/setup`                      | 409                                                            |
| TC-095 | Two-factor setup is blocked after 5 wrong codes             | P2       | UI    | Yes      | Setup started                          | Enter 5 wrong codes, then the right one         | "Too many attempts. Wait a minute and try again." Shows as off |
| TC-096 | A used code cannot turn off two-factor login                | P2       | UI    | Yes      | Two-factor user, logged in with a code | Enter the same code, reload                     | Same error as TC-089. Shows as on                              |
| TC-102 | Turning off two-factor login is blocked after 5 wrong codes | P2       | UI    | Yes      | Two-factor user                        | Enter 5 wrong codes, then the right one, reload | Same error as TC-095. Shows as on                              |
| TC-104 | An expired code does not turn on two-factor login           | P2       | UI    | Yes      | Setup started                          | Enter the code from 90 seconds ago, reload      | Same error as TC-089. Shows as off                             |

Out of scope: translations, accessibility, QR codes.
