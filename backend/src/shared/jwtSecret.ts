import { randomBytes } from 'node:crypto';

let fallback: string | undefined;

/**
 * Secret used to sign and verify the login tokens.
 *
 * There is deliberately no fixed default: a constant written in a public repository lets
 * anyone forge an ADMIN token. Without a usable JWT_SECRET a random one is generated, so
 * the API stays up but every restart signs people out.
 */
export function getJwtSecret(): string {
  const configured = process.env.JWT_SECRET;

  if (configured && configured !== 'default') return configured;

  if (!fallback) {
    fallback = randomBytes(48).toString('base64');
    console.warn(
      '[auth] JWT_SECRET não está definido: usando um segredo aleatório. ' +
        'Defina a variável para os logins sobreviverem a um reinício.',
    );
  }

  return fallback;
}
