import 'server-only';

import { cookies } from 'next/headers';

import { env, SESSION_COOKIE } from '@/config/env';
import { AppError } from '@/helpers/appError';
import { signJwt, verifyJwt } from '@/lib/jwt';

import type { AuthUser } from '@/@types/globals';

/**
 * Membaca dan memverifikasi sesi dari cookie. Algoritma yang diizinkan
 * DIKUNCI; token dengan algoritma lain ditolak.
 *
 * @returns identitas pengguna, atau `undefined` bila tidak ada/tidak valid.
 */
export const getSession = async (): Promise<AuthUser | undefined> => {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;

  if (!token) return undefined;

  const session = await verifyJwt(token, env.jwtSecret);

  if (!session) return undefined;

  return session;
};

/**
 * Guard: wajib ada sesi. Dipanggil di PERNYATAAN PERTAMA setiap Server
 * Action dan Route Handler.
 *
 * @returns identitas pengguna. Melempar `AppError("UNAUTHENTICATED")`.
 */
export const requireUser = async (): Promise<AuthUser> => {
  const user = await getSession();

  if (!user) throw new AppError('UNAUTHENTICATED');

  return user;
};

/**
 * Guard peran: wajib ada sesi dan perannya termasuk yang diizinkan.
 *
 * @param roles - peran yang diizinkan.
 * @returns identitas pengguna. Melempar `AppError("FORBIDDEN")`.
 */
export const requireRole = async (...roles: AuthUser['role'][]): Promise<AuthUser> => {
  const user = await requireUser();

  if (!roles.includes(user.role)) throw new AppError('FORBIDDEN');

  return user;
};

/**
 * Membuat token JWT dan menyimpannya ke cookie sesi.
 *
 * @param user - identitas pengguna.
 * @returns token yang dibuat.
 */
export const createSession = async (user: AuthUser): Promise<string> => {
  const token = await signJwt(
    { id: user.id, name: user.name, role: user.role },
    env.jwtSecret,
    env.sessionMaxAge,
  );

  const store = await cookies();

  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: env.sessionMaxAge,
  });

  return token;
};

/**
 * Menghapus cookie sesi (logout).
 */
export const clearSession = async (): Promise<void> => {
  const store = await cookies();

  store.delete(SESSION_COOKIE);
};
