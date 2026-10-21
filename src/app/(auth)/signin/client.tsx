'use client';

import { useState } from 'react';
import { useActionState } from 'react';

import adminSignInAction from '@/app/(auth)/_actions/adminSignIn';
import customerOtpRequestAction from '@/app/(auth)/_actions/customerOtpRequest';
import customerOtpVerifyAction from '@/app/(auth)/_actions/customerOtpVerify';

import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

import {
  CoffeeIcon,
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
type CustomerOtpRequestState = ActionResult | null;
type CustomerOtpVerifyState = ActionResult | null;

/** Form login admin */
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
        Masuk sebagai Admin
      </Button>
    </form>
  );
};

/** Form request OTP pelanggan */
type OtpRequestFormProps = {
  formAction: (formData: FormData) => void;
  pending: boolean;
  phone: string;
  onPhoneChange: (phone: string) => void;
};

const CustomerOtpRequestForm = ({
  formAction,
  pending,
  phone,
  onPhoneChange,
}: OtpRequestFormProps): React.JSX.Element => (
  <form action={formAction} className="space-y-4" noValidate>
    <p className="text-muted text-center text-sm font-medium">
      Masukkan nomor HP yang terdaftar untuk menerima kode verifikasi.
    </p>

    <Input
      label="Nomor HP"
      name="phone"
      type="tel"
      placeholder="08123456789"
      required
      autoComplete="tel"
      value={phone}
      onChange={(event) => onPhoneChange(event.target.value)}
      leftIcon={<PhoneIcon className="h-5 w-5" />}
    />

    <Button type="submit" className="w-full" isLoading={pending}>
      Kirim Kode Verifikasi
    </Button>
  </form>
);

/** Form verifikasi OTP pelanggan */
type OtpVerifyFormProps = {
  pending: boolean;
  phone: string;
  onResend: () => void;
};

const CustomerOtpVerifyForm = ({
  pending,
  phone,
  onResend,
}: OtpVerifyFormProps): React.JSX.Element => {
  const [state, verifyFormAction, verifyPending] = useActionState<CustomerOtpVerifyState, FormData>(
    customerOtpVerifyAction,
    null,
  );

  useActionToast(state);

  return (
    <form action={verifyFormAction} className="space-y-4" noValidate>
      <p className="text-muted text-center text-sm font-medium">
        Kode 6 digit telah dikirim ke <span className="font-semibold">{phone}</span>
      </p>

      <input type="hidden" name="phone" value={phone} />

      <Input
        label="Kode Verifikasi"
        name="code"
        type="tel"
        placeholder="123456"
        required
        autoComplete="one-time-code"
        inputMode="numeric"
        maxLength={6}
        error={state?.fieldErrors?.['code']}
      />

      <Button type="submit" className="w-full" isLoading={verifyPending}>
        Verifikasi &amp; Masuk
      </Button>

      <button
        type="button"
        onClick={onResend}
        disabled={pending}
        className="text-primary w-full text-sm font-medium hover:underline disabled:opacity-60"
      >
        Kode tidak sampai? Kirim ulang
      </button>
    </form>
  );
};

/** Panel OTP pelanggan: request -> verify */
type OtpPanelProps = {
  phone: string;
  onPhoneChange: (phone: string) => void;
};

const CustomerOtpPanel = ({ phone, onPhoneChange }: OtpPanelProps): React.JSX.Element => {
  const [otpState, otpFormAction, otpPending] = useActionState<CustomerOtpRequestState, FormData>(
    customerOtpRequestAction,
    null,
  );

  useActionToast(otpState);

  // Anti-enumerasi: setelah permintaan diproses, UI selalu lanjut ke
  // langkah verifikasi, apa pun hasil 서버.
  const isOtpSent = otpState?.status === 'success';

  const handleResend = (): void => {
    const formData = new FormData();

    formData.set('phone', phone);

    otpFormAction(formData);
  };

  if (!isOtpSent) {
    return (
      <CustomerOtpRequestForm
        formAction={otpFormAction}
        pending={otpPending}
        phone={phone}
        onPhoneChange={onPhoneChange}
      />
    );
  }

  return <CustomerOtpVerifyForm pending={otpPending} phone={phone} onResend={handleResend} />;
};

/** Client component utama halaman masuk */
const SignInClient = (): React.JSX.Element => {
  const [activeTab, setActiveTab] = useState<Tab>('admin');
  const [customerPhone, setCustomerPhone] = useState('');

  return (
    <div className="bg-background flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 flex justify-center">
          <CoffeeIcon className="text-primary h-14 w-14" />
        </div>

        <div className="bg-surface rounded-card border-border shadow-card border p-6 sm:p-8">
          {/* Tab Navigation */}
          <div className="border-border mb-6 flex border-b">
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className={`flex-1 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
                activeTab === 'admin'
                  ? 'border-primary text-foreground'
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
                  ? 'border-primary text-foreground'
                  : 'text-muted hover:text-foreground border-transparent'
              }`}
            >
              Pelanggan
            </button>
          </div>

          {/* Form Content */}
          <div className="space-y-4">
            {activeTab === 'admin' ? (
              <AdminSignInForm />
            ) : (
              <CustomerOtpPanel phone={customerPhone} onPhoneChange={setCustomerPhone} />
            )}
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
