export const loginMessages = {
  invalidCredentials: 'The email or password is wrong.',
  emailNotConfirmed: 'Confirm your email address first. We sent you a link.',
  codeRequired: 'Enter the six-digit code from your authenticator app.',
  invalidCode: 'The code is wrong or was already used.',
  tooManyAttempts: 'Too many attempts. Wait a minute and try again.',
};

export const twoFactorStatus = {
  on: 'On. You need a code each time you log in.',
  off: 'Off. Turn it on to ask for a code from an authenticator app at login.',
};

export const pretendIdMessages = {
  otherBrowser: 'The sign-in did not start in this browser. Try again.',
  cancelled: 'Sign-in was cancelled.',
  noValidAnswer: 'The sign-in service gave no valid answer. Try again.',
  emailNotVerified: "Your email address is not verified there, so we can't use it.",
  twoFactor: 'This account uses two-factor login. Log in with your password.',
};

export const resetMessages = {
  linkSent: 'If that address has an account, we sent it a link.',
  invalidLink: 'This link has expired or was already used.',
};

export const signupMessages = {
  emailTaken: 'An account with this email already exists.',
  invalidLink: 'This link has expired or was already used.',
};
