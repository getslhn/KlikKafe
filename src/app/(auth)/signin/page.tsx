import { redirect } from 'next/navigation';

import { getSession } from '@/lib/session';

import SignInClient from './client';

import type { ReactElement } from 'react';

/**
 * Halaman masuk (admin & pelanggan).
 * Server Component: guard sesi, render client.
 */
const SignInPage = async (): Promise<ReactElement> => {
  const user = await getSession();

  if (user) {
    if (user.role === 'admin') redirect('/admin');
    redirect('/');
  }

  return <SignInClient />;
};

export default SignInPage;
