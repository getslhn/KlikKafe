import { NextResponse } from 'next/server';

import { SESSION_COOKIE, env } from '@/config/env';
import { verifyJwt } from '@/lib/jwt';

import type { NextRequest } from 'next/server';

/** Rute publik yang tidak butuh sesi. */
const PUBLIC_PATHS = ['/signin', '/signup', '/forgot-password', '/offline'];

/**
 * Gerbang navigasi: tanpa sesi valid, alihkan ke halaman masuk.
 *
 * Fungsi ini hanya menjaga navigasi. Otorisasi resource tetap berada di
 * dalam Server Action dan Route Handler.
 *
 * @param request - request masuk.
 * @returns lanjut ke route, atau pengalihan ke `/signin`.
 */
export const proxy = async (request: NextRequest): Promise<NextResponse> => {
  const pathname = request.nextUrl.pathname;

  const isPublicPath = PUBLIC_PATHS.some((path) => pathname.startsWith(path));

  if (isPublicPath) return NextResponse.next();

  const token = request.cookies.get(SESSION_COOKIE)?.value;

  if (!token) return redirectToSignIn(request, pathname);

  const session = await verifyJwt(token, env.jwtSecret);

  if (!session) return redirectToSignIn(request, pathname);

  const isAdminArea = pathname.startsWith('/admin');

  // Area admin hanya untuk admin; area pelanggan hanya untuk pelanggan.
  if (isAdminArea && session.role !== 'admin') {
    return redirectToSignIn(request, pathname);
  }

  if (!isAdminArea && session.role !== 'customer') {
    return redirectToSignIn(request, pathname);
  }

  return NextResponse.next();
};

/**
 * Mengalihkan ke halaman masuk sambil membawa tujuan asal.
 *
 * @param request - request asal.
 * @param pathname - path tujuan yang diminta.
 * @returns respons pengalihan.
 */
const redirectToSignIn = (request: NextRequest, pathname: string): NextResponse => {
  const signInUrl = new URL('/signin', request.url);

  signInUrl.searchParams.set('callback', pathname);

  return NextResponse.redirect(signInUrl);
};

export const config = {
  matcher: [
    /*
     * Semua path kecuali:
     * - api/ (Route Handler punya guard sendiri)
     * - _next/static dan _next/image (aset build)
     * - favicon.ico dan berkas aset lain (manifest, service worker, ikon)
     * - halaman publik (signin, signup, forgot-password, offline)
     */
    '/((?!api/|_next/static|_next/image|favicon.ico|klikkafe.svg|manifest.json|sw.js|icons/|apple-touch-icon.png|signin|signup|forgot-password|offline).*)',
  ],
};
