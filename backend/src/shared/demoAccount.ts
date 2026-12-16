/**
 * The demo login is published in the README so anyone can try the app. It must not be able
 * to do things that would lock other visitors out or leave a permanent admin behind.
 */
export function isDemoAccount(email: string): boolean {
  const demoEmail = process.env.DEMO_ACCOUNT_EMAIL ?? 'admin@demo.com';
  return demoEmail !== '' && email.toLowerCase() === demoEmail.toLowerCase();
}
