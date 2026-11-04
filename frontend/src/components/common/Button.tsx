/**
 * Accessible Button Component
 * Reusable interactive button adhering to WCAG AA guidelines with visible focus indicators
 * and support for brand accent colors (#7A1F2B).
 */

import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  className = '',
  disabled,
  ...props
}) => {
  const sizeStyles = {
    sm: 'px-2.5 py-1 text-xs',
    md: 'px-3.5 py-2 text-sm',
    lg: 'px-4 py-2.5 text-base',
  }[size];

  const variantStyles = {
    // Deep Maroon #7A1F2B accent
    primary:
      'bg-[#7A1F2B] text-white hover:bg-[#631722] active:bg-[#4E1019] shadow-xs dark:bg-[#7A1F2B] dark:hover:bg-[#8F2734]',
    // Navy #0F172A secondary
    secondary:
      'bg-[#0F172A] text-white hover:bg-[#1E293B] active:bg-[#020617] dark:bg-slate-800 dark:hover:bg-slate-700',
    outline:
      'border border-slate-300 bg-transparent text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800',
    ghost:
      'bg-transparent text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white',
    danger:
      'bg-red-700 text-white hover:bg-red-800 active:bg-red-900 dark:bg-red-800 dark:hover:bg-red-700',
  }[variant];

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A1F2B] disabled:cursor-not-allowed disabled:opacity-50 ${sizeStyles} ${variantStyles} ${className}`}
      disabled={disabled}
      {...props}
    >
      {icon && <span className="shrink-0" aria-hidden="true">{icon}</span>}
      {children}
    </button>
  );
};
