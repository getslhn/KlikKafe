'use client';

import { useRef, useState } from 'react';
import type { ChangeEvent, FocusEvent, InputHTMLAttributes, ReactNode } from 'react';

import { cn } from '@/helpers/utils';

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'ref'> & {
  /** Label untuk input. */
  label: string;
  /** Pesan galat (ditampilkan setelah blur). */
  error?: string;
  /** Teks bantuan di bawah input. */
  hint?: string;
  /** Ikon di sebelah kiri input. */
  leftIcon?: ReactNode;
  /** Ikon di sebelah kanan input. */
  rightIcon?: ReactNode;
};

/**
 * Input primitif dengan label, error, dan hint.
 *
 * Pesan galat baru muncul setelah input kehilangan fokus, lalu hilang
 * seketika begitu pengguna memperbaiki isian.
 *
 * @param props - properti input.
 * @returns elemen input dengan wrapper.
 */
const Input = ({
  label,
  error,
  hint,
  leftIcon,
  rightIcon,
  className,
  id,
  type = 'text',
  required,
  disabled,
  readOnly,
  'aria-describedby': ariaDescribedBy,
  onBlur,
  onChange,
  ...props
}: InputProps): React.JSX.Element => {
  const inputId = id ?? label.toLowerCase().replace(/\s+/g, '-');
  const errorId = error ? `${inputId}-error` : undefined;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const describedBy = [errorId, hintId, ariaDescribedBy].filter(Boolean).join(' ') || undefined;

  const hasInteractedRef = useRef(false);
  const [showError, setShowError] = useState(false);

  const handleBlur = (event: FocusEvent<HTMLInputElement>): void => {
    hasInteractedRef.current = true;
    setShowError(true);
    onBlur?.(event);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    // Galat hilang seketika begitu isian diperbaiki, tanpa menunggu blur lagi.
    if (hasInteractedRef.current && error) setShowError(false);
    onChange?.(event);
  };

  return (
    <div className="w-full">
      <label htmlFor={inputId} className="text-foreground mb-1.5 block text-sm font-medium">
        {label}
        {required ? (
          <span className="text-danger ml-1" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      <div className="relative">
        {leftIcon ? (
          <div
            className="text-muted pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
            aria-hidden="true"
          >
            {leftIcon}
          </div>
        ) : null}
        <input
          id={inputId}
          type={type}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          className={cn(
            'rounded-input bg-surface text-foreground placeholder:text-muted w-full border',
            'transition-colors focus:ring-2 focus:outline-none',
            'min-h-11 px-4 py-2.5 text-sm',
            leftIcon ? 'pl-10' : undefined,
            rightIcon ? 'pr-10' : undefined,
            showError && error
              ? 'border-danger focus:ring-danger/20'
              : 'border-border focus:ring-primary/20',
            disabled && 'cursor-not-allowed opacity-50',
            className,
          )}
          aria-invalid={showError && !!error}
          aria-describedby={describedBy}
          onBlur={handleBlur}
          onChange={handleChange}
          {...props}
        />
        {rightIcon ? (
          <div className="text-muted absolute top-1/2 right-3 -translate-y-1/2">{rightIcon}</div>
        ) : null}
      </div>
      {showError && error ? (
        <p id={errorId} className="text-danger mt-1.5 text-sm font-medium" role="alert">
          {error}
        </p>
      ) : null}
      {!showError && hint ? (
        <p id={hintId} className="text-muted mt-1.5 text-sm font-medium">
          {hint}
        </p>
      ) : null}
    </div>
  );
};

export default Input;
