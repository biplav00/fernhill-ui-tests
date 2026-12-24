import { createHmac } from 'node:crypto';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

/** The current six-digit authenticator code (RFC 6238, SHA-1, 30 seconds). */
export function totp(secret: string, now = Date.now()) {
  const bits = [...secret].map((c) => ALPHABET.indexOf(c).toString(2).padStart(5, '0')).join('');
  const key = Buffer.from(bits.match(/.{8}/g)!.map((byte) => parseInt(byte, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(now / 30_000)));
  const digest = createHmac('sha1', key).update(counter).digest();
  const offset = digest[digest.length - 1] & 15;
  return String((digest.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).padStart(6, '0');
}

/** The next code. The shop accepts it one step early, and takes each step only once, so use it after a login. */
export const nextTotp = (secret: string) => totp(secret, Date.now() + 30_000);

/** A real code from 90 seconds ago, which is too old to use. */
export const expiredTotp = (secret: string) => totp(secret, Date.now() - 90_000);

/** A well-formed code that differs from the current one. */
export const wrongTotp = (secret: string) => String((Number(totp(secret)) + 1) % 1_000_000).padStart(6, '0');
