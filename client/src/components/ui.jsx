import { useEffect } from 'react';
import { Loader2, Scale, X } from 'lucide-react';
import { cn } from '../lib/utils';

export function Logo({ compact = false, className = '' }) {
  return (
    <span className={cn('inline-flex items-center gap-2 sm:gap-2.5', className)}>
      <span className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-brand-800 via-brand-600 to-navy-950 shadow-glow sm:h-10 sm:w-10">
        <Scale className="h-5 w-5 text-white" strokeWidth={2.2} />
        <span className="absolute -right-2 -top-2 h-6 w-6 rounded-full bg-white/15 blur-md" />
      </span>
      {!compact && (
        <span className="leading-tight">
          <span className="block text-[13px] font-bold tracking-tight text-slate-900 dark:text-white sm:text-[15px]">
            LexPeru <span className="text-brand-600 dark:text-brand-300">AI</span>
          </span>
          <span className="hidden text-[9px] font-medium uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500 min-[360px]:block sm:text-[10px]">
            Legal Intelligence
          </span>
        </span>
      )}
    </span>
  );
}

const buttonVariants = {
  primary:
    'bg-gradient-to-b from-brand-600 to-brand-700 text-white shadow-[0_8px_24px_-8px_rgba(37,99,235,0.8)] hover:from-brand-500 hover:to-brand-600 active:from-brand-700 active:to-brand-800',
  secondary:
    'bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100',
  outline:
    'border border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:text-brand-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-brand-500/50 dark:hover:text-white',
  ghost:
    'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white',
  danger:
    'bg-rose-600 text-white hover:bg-rose-500 dark:bg-rose-600 dark:hover:bg-rose-500',
  soft: 'bg-brand-50 text-brand-700 hover:bg-brand-100 dark:bg-brand-500/15 dark:text-brand-200 dark:hover:bg-brand-500/25',
};

const buttonSizes = {
  compact: 'h-9 gap-1.5 whitespace-nowrap px-3 text-xs sm:h-10 sm:gap-2 sm:px-4 sm:text-[13px]',
  sm: 'h-9 px-3.5 text-[13px]',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-6 text-[15px]',
  icon: 'h-10 w-10',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  className,
  children,
  disabled,
  as: Component = 'button',
  type,
  ...props
}) {
  const isNativeButton = Component === 'button';
  return (
    <Component
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25 disabled:cursor-not-allowed disabled:opacity-60',
        buttonVariants[variant],
        buttonSizes[size],
        className,
      )}
      {...(isNativeButton ? { type: type || 'button', disabled: disabled || loading } : {})}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </Component>
  );
}

export function Card({ className, children, ...props }) {
  return (
    <div className={cn('surface', className)} {...props}>
      {children}
    </div>
  );
}

export function Badge({ className, children }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Input({ className, ...props }) {
  return <input className={cn('field', className)} {...props} />;
}

export function Textarea({ className, ...props }) {
  return <textarea className={cn('field resize-none leading-relaxed', className)} {...props} />;
}

export function Select({ className, children, ...props }) {
  return (
    <select className={cn('field appearance-none pr-9', className)} {...props}>
      {children}
    </select>
  );
}

function Spinner({ className }) {
  return <Loader2 className={cn('h-5 w-5 animate-spin text-brand-600 dark:text-brand-300', className)} />;
}

export function PageLoader({ label = 'Cargando...' }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
      <div className="relative">
        <div className="absolute inset-0 animate-ping rounded-full bg-brand-500/20" />
        <Spinner className="relative h-8 w-8" />
      </div>
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
    </div>
  );
}

export function Skeleton({ className }) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl bg-slate-200/70 dark:bg-white/5',
        'after:absolute after:inset-0 after:-translate-x-full after:animate-shimmer after:bg-gradient-to-r after:from-transparent after:via-white/40 after:to-transparent dark:after:via-white/10',
        className,
      )}
    />
  );
}

export function EmptyState({ icon: Icon = Scale, title, description, action, className }) {
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 py-14 text-center', className)}>
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm text-slate-500 dark:text-slate-400">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Progress({ value = 0, className, barClassName }) {
  return (
    <div className={cn('h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10', className)}>
      <div
        className={cn('h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-600 transition-all', barClassName)}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}

export function Avatar({ name = 'Usuario', className }) {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
  return (
    <span
      className={cn(
        'grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-indigo-600 text-xs font-bold text-white',
        className,
      )}
    >
      {letters || 'U'}
    </span>
  );
}

export function Modal({ open, onClose, title, description, children, footer, className }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6">
      <button
        type="button"
        aria-label="Cerrar"
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          'relative z-10 flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-slate-200 bg-white shadow-soft-lg animate-fade-up dark:border-white/10 dark:bg-[#0B1220] sm:rounded-3xl',
          className,
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200/70 px-6 py-4 dark:border-white/10">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h3>
            {description && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && (
          <div className="border-t border-slate-200/70 px-6 py-4 dark:border-white/10">{footer}</div>
        )}
      </div>
    </div>
  );
}
