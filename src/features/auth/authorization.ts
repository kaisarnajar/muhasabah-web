/**
 * Centralized utility for user authorization and access control.
 * Controls which emails are allowed to register, log in, or request password resets.
 */

/**
 * Returns a list of authorized emails parsed from the environment.
 */
function getAuthorizedEmails(): string[] {
  const emailsEnv = process.env.AUTHORIZED_EMAILS || '';
  if (!emailsEnv) {
    return [];
  }
  return emailsEnv
    .split(',')
    .map(email => email.trim().toLowerCase())
    .filter(email => email.length > 0);
}

/**
 * Check if the given email is authorized to access the system.
 * Without AUTHORIZED_EMAILS, nobody is.
 */
export function isEmailAuthorized(email: string): boolean {
  if (!email) {
    return false;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const authorizedEmails = getAuthorizedEmails();
  
  return authorizedEmails.includes(normalizedEmail);
}
