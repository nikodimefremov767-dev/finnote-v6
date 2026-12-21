import { useEffect, type ReactNode } from 'react';
import { IconClose } from '@/components/Icons';

export function Card({
  children,
  className = '',
  onClick,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`rounded-card border border-line bg-surface ${onClick ? 'press cursor-pointer' : ''} ${className}`}
      style={{ boxShadow: '0 1px 2px rgba(0,0,0,0.25)' }}
    >
      {children}
    </div>
  );
}

export function PrimaryButton({
  children,
  onClick,
  disabled,
  className = '',
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`press w-full rounded-2xl bg-accent font-semibold text-accent-text disabled:opacity-40 ${className}`}
      style={{ minHeight: 52, fontSize: 16 }}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  onClick,
  className = '',
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`press flex items-center justify-center gap-2 rounded-2xl border border-line bg-surface-alt py-3.5 font-medium text-ink ${className}`}
      style={{ fontSize: 15 }}
    >
      {children}
    </button>
  );
}

export function Sheet({
  open,
  title,
  onClose,
  children,
  maxHeight = '88vh',
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  maxHeight?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      <div
        className="backdrop-enter absolute inset-0 bg-black/60"
        onClick={onClose}
      />
      <div
        className="sheet-enter relative mx-auto w-full max-w-md overflow-y-auto rounded-t-[24px] border-t border-line bg-surface no-scrollbar"
        style={{ maxHeight, paddingBottom: 'calc(24px + var(--safe-bottom))' }}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between bg-surface px-5 pb-3 pt-4">
          <div className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-dim opacity-40" />
          <h2 className="mt-2 text-[17px] font-semibold text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="press mt-2 flex h-8 w-8 items-center justify-center rounded-full bg-surface-alt text-sub"
            aria-label="Закрыть"
          >
            <IconClose width={18} height={18} />
          </button>
        </div>
        <div className="px-5">{children}</div>
      </div>
    </div>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex rounded-2xl border border-line bg-surface p-1">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={`press flex-1 rounded-xl py-2 text-[14px] font-medium transition-colors ${
              active ? 'bg-accent text-accent-text' : 'text-sub'
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  hint,
}: {
  icon: ReactNode;
  title: string;
  hint: string;
}) {
  return (
    <div className="flex flex-col items-center gap-2 px-8 py-12 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-line bg-surface text-dim">
        {icon}
      </div>
      <p className="mt-2 text-[15px] font-medium text-ink">{title}</p>
      <p className="text-[13px] leading-[1.5] text-sub">{hint}</p>
    </div>
  );
}
