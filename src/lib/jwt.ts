import { SignJWT, jwtVerify } from 'jose';

/**
 * Klaim sesi yang disimpan di dalam payload token.
 */
export type SessionClaims = {
  /** ID pengguna. */
  id: string;
  /** Nama tampilan pengguna. */
  name: string;
  /** Peran pengguna. */
  role: 'admin' | 'customer';
};

/**
 * Sesi yang sudah diverifikasi dari token.
 */
export type VerifiedSession = {
  /** ID pengguna. */
  id: string;
  /** Nama tampilan pengguna. */
  name: string;
  /** Peran pengguna. */
  role: 'admin' | 'customer';
};

/**
 * Mengubah secret string menjadi kunci HMAC.
 *
 * @param secret - secret penandatangan.
 * @returns kunci HMAC-SHA256.
 */
const toKey = (secret: string): Uint8Array => new TextEncoder().encode(secret);

/**
 * Membuat token JWT HS256 berisi klaim sesi.
 *
 * Algoritma dikunci HS256; token dengan `alg` lain ditolak saat verifikasi.
 *
 * @param claims - klaim sesi.
 * @param secret - secret penandatangan.
 * @param expiresInSeconds - masa berlaku token dalam detik.
 * @returns token JWT lengkap.
 */
export const signJwt = async (
  claims: SessionClaims,
  secret: string,
  expiresInSeconds: number,
): Promise<string> =>
  new SignJWT({ name: claims.name, role: claims.role })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setSubject(claims.id)
    .setIssuedAt()
    .setExpirationTime(`${expiresInSeconds}s`)
    .sign(toKey(secret));

/**
 * Memverifikasi tanda tangan dan masa berlaku token JWT HS256.
 *
 * @param token - token lengkap dari cookie.
 * @param secret - secret penandatangan.
 * @returns sesi bila valid, atau `undefined` bila rusak/kedaluwarsa.
 */
export const verifyJwt = async (
  token: string,
  secret: string,
): Promise<VerifiedSession | undefined> => {
  try {
    // Algoritma yang diizinkan dikunci; `exp` diperiksa oleh `jwtVerify`.
    const { payload } = await jwtVerify(token, toKey(secret), { algorithms: ['HS256'] });

    if (typeof payload.sub !== 'string') return undefined;

    const name = typeof payload.name === 'string' ? payload.name : '';
    const role = payload.role === 'admin' ? 'admin' : 'customer';

    return { id: payload.sub, name, role };
  } catch {
    // Token rusak/kedaluwarsa diperlakukan sama dengan tanpa sesi.
    return undefined;
  }
};
