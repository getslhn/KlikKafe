'use client';

import { useActionState, useMemo, useState } from 'react';

import createCustomerAction from '@/app/(business)/_actions/createCustomer';

import { PhoneIcon, PlusIcon, SearchIcon, UserIcon, UsersIcon } from '@/components/element/Icons';
import * as Datetime from '@/utils/datetime';
import { cn } from '@/helpers/utils';
import useActionToast from '@/hooks/useActionToast';

import type { ReactElement } from 'react';
import type { ActionResult } from '@/@types/globals';
import type { UserData } from '@/@types/user';

type AdminCustomersClientProps = {
  /** Pelanggan yang ditampilkan. */
  customers: UserData[];
  /** Total pelanggan terdaftar. */
  total: number;
};

type CreateCustomerState = ActionResult<UserData> | null;

/**
 * Client component halaman pelanggan admin.
 */
const AdminCustomersClient = ({ customers, total }: AdminCustomersClientProps): ReactElement => {
  const [state, formAction, pending] = useActionState<CreateCustomerState, FormData>(
    createCustomerAction,
    null,
  );

  const [search, setSearch] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);

  useActionToast(state);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return customers;

    return customers.filter(
      (customer) => customer.name.toLowerCase().includes(query) || customer.phone.includes(query),
    );
  }, [customers, search]);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-header text-foreground text-2xl font-bold">Pelanggan</h1>
          <p className="font-body text-muted mt-1 text-sm font-medium">
            {total} pelanggan terdaftar
          </p>
        </div>

        <button
          type="button"
          onClick={(): void => setIsFormOpen((value) => !value)}
          aria-expanded={isFormOpen}
          className="bg-primary text-surface hover:bg-primary-hover rounded-button font-button inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold"
        >
          <PlusIcon className="h-4 w-4" aria-hidden="true" />
          Tambah Pelanggan
        </button>
      </header>

      {/* Form tambah pelanggan */}
      {isFormOpen && (
        <section className="rounded-card border-border shadow-card border bg-white p-5">
          <h2 className="font-header text-foreground mb-4 text-lg font-semibold">Pelanggan Baru</h2>

          <form action={formAction} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="customer-phone"
                className="font-body text-foreground mb-2 block text-sm font-medium"
              >
                Nomor HP
              </label>
              <div className="relative">
                <PhoneIcon
                  className="text-muted absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="customer-phone"
                  name="phone"
                  type="tel"
                  placeholder="08123456789"
                  className="rounded-input border-border bg-surface text-foreground placeholder:text-muted focus:ring-primary/20 w-full border py-3 pr-4 pl-10 text-sm focus:ring-2 focus:outline-none"
                />
              </div>
              {state?.fieldErrors?.['phone'] && (
                <p className="text-danger mt-1 text-xs font-medium">{state.fieldErrors['phone']}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="customer-name"
                className="font-body text-foreground mb-2 block text-sm font-medium"
              >
                Nama Lengkap
              </label>
              <div className="relative">
                <UserIcon
                  className="text-muted absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="customer-name"
                  name="name"
                  type="text"
                  placeholder="Contoh: Rina Putri"
                  className="rounded-input border-border bg-surface text-foreground placeholder:text-muted focus:ring-primary/20 w-full border py-3 pr-4 pl-10 text-sm focus:ring-2 focus:outline-none"
                />
              </div>
              {state?.fieldErrors?.['name'] && (
                <p className="text-danger mt-1 text-xs font-medium">{state.fieldErrors['name']}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="customer-password"
                className="font-body text-foreground mb-2 block text-sm font-medium"
              >
                Password
              </label>
              <input
                id="customer-password"
                name="password"
                type="text"
                placeholder="Minimal 6 karakter"
                className="rounded-input border-border bg-surface text-foreground placeholder:text-muted focus:ring-primary/20 w-full border p-3 text-sm focus:ring-2 focus:outline-none"
              />
              {state?.fieldErrors?.['password'] && (
                <p className="text-danger mt-1 text-xs font-medium">
                  {state.fieldErrors['password']}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={pending}
              className="bg-accent text-surface hover:bg-accent-hover rounded-button font-button flex h-12 w-full items-center justify-center gap-2 text-sm font-semibold disabled:opacity-50"
            >
              {pending ? 'Menyimpan...' : 'Simpan Pelanggan'}
            </button>
          </form>
        </section>
      )}

      {/* Pencarian */}
      <div className="relative">
        <SearchIcon
          className="text-muted absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2"
          aria-hidden="true"
        />
        <input
          type="search"
          placeholder="Cari nama atau nomor HP..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="rounded-input border-border bg-surface text-foreground placeholder:text-muted focus:ring-primary/20 w-full border py-3 pr-4 pl-10 text-sm focus:ring-2 focus:outline-none"
          aria-label="Cari pelanggan"
        />
      </div>

      {/* Daftar pelanggan */}
      {filtered.length === 0 ? (
        <article className="rounded-card border-border shadow-card border bg-white p-8 text-center">
          <div className="bg-muted/10 text-muted mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
            <UsersIcon className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 className="font-header text-foreground text-lg font-semibold">
            Pelanggan tidak ditemukan
          </h2>
          <p className="font-body text-muted mt-2 text-sm font-medium">
            {search ? 'Coba kata kunci lain.' : 'Belum ada pelanggan terdaftar.'}
          </p>
        </article>
      ) : (
        <div className="rounded-card border-border shadow-card overflow-hidden border bg-white">
          <table className="w-full text-center text-sm">
            <thead className="bg-muted/10 text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 text-center font-semibold">
                  Nama
                </th>
                <th scope="col" className="px-4 py-3 text-center font-semibold">
                  Nomor HP
                </th>
                <th scope="col" className="px-4 py-3 text-center font-semibold">
                  Stamp
                </th>
                <th scope="col" className="px-4 py-3 text-center font-semibold">
                  Terdaftar
                </th>
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {filtered.map((customer) => (
                <tr key={customer.id}>
                  <td className="font-body text-foreground px-4 py-3 font-medium">
                    {customer.name}
                  </td>
                  <td className="font-body text-muted px-4 py-3">{customer.phone}</td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        'rounded-pill px-2 py-0.5 text-xs font-semibold',
                        customer.stamp_count > 0
                          ? 'bg-primary/10 text-primary'
                          : 'bg-muted/10 text-muted',
                      )}
                    >
                      {customer.stamp_count}
                    </span>
                  </td>
                  <td className="font-body text-muted px-4 py-3">
                    {Datetime.formatDate(customer.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminCustomersClient;
