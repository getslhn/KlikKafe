'use client';

import { useState } from 'react';
import { useActionState } from 'react';

import adminSignInAction from '@/app/(auth)/_actions/adminSignIn';
import customerSignInAction from '@/app/(auth)/_actions/customerSignIn';

import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

import {
  KlikKafeIcon,
  LockIcon,
  PhoneIcon,
  UserIcon,
  EyeIcon,
  EyeSlashIcon,
} from '@/components/element/Icons';
import { envClient } from '@/config/envClient';

import useActionToast from '@/hooks/useActionToast';

import type { ActionResult } from '@/@types/globals';

type Tab = 'admin' | 'customer';

type AdminSignInState = ActionResult | null;
type CustomerSignInState = ActionResult | null;

/** Form login admin: username atau email + password. */
const AdminSignInForm = (): React.JSX.Element => {
  const [showPassword, setShowPassword] = useState(false);
  const [state, formAction, pending] = useActionState<AdminSignInState, FormData>(
    adminSignInAction,
    null,
  );

  useActionToast(state);

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <Input
        label="Username atau Email"
        name="identifier"
        type="text"
        placeholder="admin atau admin@klikkafe.id"
        required
        autoComplete="username"
        leftIcon={<UserIcon className="h-5 w-5" />}
        error={state?.fieldErrors?.['identifier']}
      />

      <Input
        label="Password"
        name="password"
        type={showPassword ? 'text' : 'password'}
        placeholder="••••••••"
        required
        autoComplete="current-password"
        leftIcon={<LockIcon className="h-5 w-5" />}
        rightIcon={
          <button
            type="button"
            className="text-muted hover:text-foreground transition-colors"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
          >
            {showPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
          </button>
        }
        error={state?.fieldErrors?.['password']}
      />

      <Button type="submit" className="w-full" isLoading={pending}>
        <UserIcon className="h-5 w-5" />
        Masuk sebagai Admin
      </Button>
    </form>
  );
};

/** Form login pelanggan: nomor HP + password. */
const CustomerSignInForm = (): React.JSX.Element => {
  const [showPassword, setShowPassword] = useState(false);
  const [state, formAction, pending] = useActionState<CustomerSignInState, FormData>(
    customerSignInAction,
    null,
  );

  useActionToast(state);

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <p className="text-muted text-center text-sm font-medium">
        Masuk dengan nomor HP dan password yang terdaftar.
      </p>

      <Input
        label="Nomor HP"
        name="phone"
        type="tel"
        placeholder="08123456789"
        required
        autoComplete="tel"
        leftIcon={<PhoneIcon className="h-5 w-5" />}
        error={state?.fieldErrors?.['phone']}
      />

      <Input
        label="Password"
        name="password"
        type={showPassword ? 'text' : 'password'}
        placeholder="••••••••"
        required
        autoComplete="current-password"
        leftIcon={<LockIcon className="h-5 w-5" />}
        rightIcon={
          <button
            type="button"
            className="text-muted hover:text-foreground transition-colors"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
          >
            {showPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
          </button>
        }
        error={state?.fieldErrors?.['password']}
      />

      <Button type="submit" className="w-full" isLoading={pending}>
        <UserIcon className="h-5 w-5" />
        Masuk sebagai Pelanggan
      </Button>

      <p className="text-muted text-center text-xs font-medium">
        Belum punya akun? Hubungi staff cafe untuk dibuatkan akun.
      </p>
    </form>
  );
};

/** Client component utama halaman masuk */
const SignInClient = (): React.JSX.Element => {
  const [activeTab, setActiveTab] = useState<Tab>('admin');

  return (
    <div className="bg-background flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 flex justify-center">
          <KlikKafeIcon className="text-primary h-14 w-14" />
        </div>

        <div className="bg-surface rounded-card border-border shadow-card border p-6 sm:p-8">
          {/* Tab Navigation */}
          <div className="border-border mb-6 flex border-b">
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className={`flex-1 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
                activeTab === 'admin'
                  ? 'border-primary text-foreground hover:bg-primary/10'
                  : 'text-muted hover:text-foreground border-transparent'
              }`}
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('customer')}
              className={`flex-1 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
                activeTab === 'customer'
                  ? 'border-primary text-foreground hover:bg-primary/10'
                  : 'text-muted hover:text-foreground border-transparent'
              }`}
            >
              Pelanggan
            </button>
          </div>

          {/* Form Content */}
          <div className="space-y-4">
            {activeTab === 'admin' ? <AdminSignInForm /> : <CustomerSignInForm />}
          </div>

          {/* Brand Footer */}
          <p className="text-muted mt-8 text-center text-sm font-medium">
            {envClient.appName} &copy; {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignInClient;
