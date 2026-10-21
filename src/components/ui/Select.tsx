'use client';

import { Label, Listbox, ListboxButton, ListboxOption, ListboxOptions } from '@headlessui/react';
import { useId, useState } from 'react';

import { ArrowDownIcon, CheckIcon } from '@/components/element/Icons';
import { cn } from '@/helpers/utils';

/** Satu opsi yang bisa dipilih pada {@link Select}. */
export type SelectOption = {
  /** Nilai opsi; dikirim ke server sebagai isi field formulir. */
  value: string;
  /** Teks yang ditampilkan pada tombol dan daftar opsi. */
  label: string;
  /** Opsi tidak bisa dipilih. */
  disabled?: boolean;
};

export type SelectProps = {
  /** Label di atas kontrol. */
  label?: string;
  /** Nama field formulir; nilai terpilih ikut terkirim saat form disubmit. */
  name?: string;
  /** Opsi yang bisa dipilih. */
  options: SelectOption[];
  /** Nilai terpilih (mode terkontrol). */
  value?: string;
  /** Nilai awal (mode tak terkontrol). */
  defaultValue?: string;
  /** Pemanggil saat pengguna memilih opsi lain. */
  onChange?: (value: string) => void;
  /** Teks yang tampil saat belum ada opsi terpilih. */
  placeholder?: string;
  /** Pesan galat di bawah kontrol. */
  error?: string;
  /** Teks bantuan di bawah kontrol. */
  hint?: string;
  /** Apakah field wajib diisi. */
  required?: boolean;
  /** Apakah kontrol dinonaktifkan. */
  disabled?: boolean;
  /** Id kontrol; dipakai untuk pengaitan label dan pesan galat. */
  id?: string;
  /** Kelas tambahan pada pembungkus kontrol. */
  className?: string;
};

/**
 * Kontrol pilihan dropdown tanpa tampilan bawaan browser.
 *
 * Dibangun di atas `Listbox` Headless UI: gaya mengikuti token tema
 * KlikKafe, navigasi keyboard dan pembaca layar ditangani pustaka, dan
 * nilai terpilih tetap terkirim sebagai field formulir biasa.
 *
 * @param props - properti select.
 * @returns elemen listbox beserta label, galat, dan bantuannya.
 */
const Select = ({
  label,
  name,
  options,
  value,
  defaultValue,
  onChange,
  placeholder = 'Pilih salah satu',
  error,
  hint,
  required,
  disabled,
  id,
  className,
}: SelectProps): React.JSX.Element => {
  const generatedId = useId().replace(/:/g, '');
  const controlId = id ?? `select-${generatedId}`;
  const errorId = `${controlId}-error`;
  const hintId = `${controlId}-hint`;

  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<string>(defaultValue ?? '');
  const selectedValue = isControlled ? value : internalValue;
  const selectedOption = options.find((option) => option.value === selectedValue);

  /**
   * Menerima pilihan baru dari Headless UI lalu meneruskannya ke pemanggil.
   * Pada mode tak terkontrol, nilai internal ikut diperbarui.
   *
   * @param next - nilai opsi yang dipilih.
   */
  const handleChange = (next: string): void => {
    if (!isControlled) setInternalValue(next);
    onChange?.(next);
  };

  return (
    <Listbox value={selectedValue} onChange={handleChange} name={name} disabled={disabled}>
      <div className={cn('w-full', className)}>
        {label ? (
          <Label className="font-body text-foreground mb-2 block text-sm font-medium">
            {label}
            {required ? (
              <span className="text-danger ml-1" aria-hidden="true">
                *
              </span>
            ) : null}
          </Label>
        ) : null}

        <div className="relative">
          <ListboxButton
            id={controlId}
            className={cn(
              'rounded-input bg-surface text-foreground focus:ring-primary/20',
              'flex w-full cursor-pointer items-center justify-between gap-2 border p-3 text-left text-sm',
              'focus:ring-2 focus:outline-none',
              error ? 'border-danger focus:ring-danger/20' : 'border-border focus:ring-primary/20',
              disabled && 'cursor-not-allowed opacity-50',
            )}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : hint ? hintId : undefined}
          >
            {({ open }): React.JSX.Element => (
              <>
                <span className={cn('truncate', !selectedOption && 'text-muted')}>
                  {selectedOption?.label ?? placeholder}
                </span>
                <ArrowDownIcon
                  className={cn(
                    'text-muted h-4 w-4 shrink-0 transition-transform duration-150',
                    open && 'rotate-180',
                  )}
                />
              </>
            )}
          </ListboxButton>

          <ListboxOptions
            transition
            className={cn(
              'rounded-input border-border bg-surface shadow-card absolute top-full left-0 z-50 mt-1',
              'max-h-60 w-full overflow-auto border p-1',
              'transition duration-150 ease-out',
              'data-closed:scale-95 data-closed:opacity-0',
              'motion-reduce:transition-none',
            )}
          >
            {options.map((option) => (
              <ListboxOption
                key={option.value}
                value={option.value}
                disabled={option.disabled}
                className={cn(
                  'text-foreground hover:bg-background data-focus:bg-background',
                  'flex cursor-pointer items-center justify-between gap-2 data-selected:font-semibold',
                  'rounded-md px-3 py-2 text-sm',
                  option.disabled && 'text-muted cursor-not-allowed opacity-60',
                )}
              >
                {({ selected }): React.JSX.Element => (
                  <>
                    <span className="truncate">{option.label}</span>
                    {selected ? <CheckIcon className="text-primary h-4 w-4 shrink-0" /> : null}
                  </>
                )}
              </ListboxOption>
            ))}
          </ListboxOptions>
        </div>

        {error ? (
          <p id={errorId} className="text-danger mt-1.5 text-sm font-medium" role="alert">
            {error}
          </p>
        ) : null}

        {!error && hint ? (
          <p id={hintId} className="text-muted mt-1.5 text-sm font-medium">
            {hint}
          </p>
        ) : null}
      </div>
    </Listbox>
  );
};

export default Select;
