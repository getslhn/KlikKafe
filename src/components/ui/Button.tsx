import type { ButtonHTMLAttributes, ReactNode } from 'react';

import { cn } from '@/helpers/utils';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Varian visual tombol. */
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  /** Ukuran tombol. */
  size?: 'sm' | 'md' | 'lg';
  /** Apakah tombol dalam status memuat. */
  isLoading?: boolean;
  /** Konten tambahan di sebelah kiri label. */
  leftIcon?: ReactNode;
  /** Konten tambahan di sebelah kanan label. */
  rightIcon?: ReactNode;
};

/**
 * Tombol primitif tanpa konteks bisnis.
 * @param props - properti tombol.
 * @returns elemen tombol.
 */
const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  disabled,
  className,
  ...props
}: ButtonProps): React.JSX.Element => {
  const baseStyles =
    'inline-flex cursor-pointer items-center justify-center gap-2 font-button rounded-button min-h-11 px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50';

  const variantStyles: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary: 'bg-primary text-surface hover:bg-primary-hover focus-visible:outline-primary',
    secondary:
      'bg-surface text-foreground border border-border hover:bg-foreground/5 focus-visible:outline-foreground',
    danger: 'bg-danger text-surface hover:bg-danger-hover focus-visible:outline-danger',
    ghost: 'text-foreground hover:bg-foreground/10 focus-visible:outline-foreground',
  };

  const sizeStyles: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'min-h-9 px-3 py-2 text-xs',
    md: 'min-h-11 px-4 py-2.5 text-sm',
    lg: 'min-h-12 px-6 py-3 text-base',
  };

  return (
    <button
      className={cn(
        baseStyles,
        variantStyles[variant ?? 'primary'],
        sizeStyles[size ?? 'md'],
        className,
      )}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      {...props}
    >
      {isLoading ? (
        <svg
          className="h-4 w-4 animate-spin"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      ) : (
        <>
          {leftIcon && <span aria-hidden="true">{leftIcon}</span>}
          {children}
          {rightIcon && <span aria-hidden="true">{rightIcon}</span>}
        </>
      )}
    </button>
  );
};

export default Button;
