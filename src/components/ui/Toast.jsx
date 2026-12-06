import { useEffect } from 'react';
import { cn } from '@/lib/utils';

const TYPE_ICONS = {
  success: '✓',
  error: '!',
  info: 'i',
};

const TYPE_BG = {
  success: 'bg-status-success text-cream-card',
  error: 'bg-status-error text-cream-card',
  info: 'bg-brown-dark text-cream-card',
};

/**
 * Notifikasi singkat (Toast) persis seperti acuan (kanan atas, latar solid hijau/merah/cokelat).
 */
export default function Toast({
  isVisible = false,
  type = 'success',
  message = '',
  onClose,
  duration = 4000,
  inline = false,
}) {
  useEffect(() => {
    if (!isVisible || inline || !duration || !onClose) return undefined;
    const timer = setTimeout(() => onClose(), duration);
    return () => clearTimeout(timer);
  }, [isVisible, inline, duration, onClose]);

  if (!isVisible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex max-w-[460px] items-center gap-3 rounded-[14px] border-[1.5px] border-brown-dark px-5 py-4 text-[17px] font-bold shadow-float',
        TYPE_BG[type] || TYPE_BG.info,
        inline ? 'static' : 'fixed right-6 top-6 z-[60]'
      )}
    >
      <span
        className="inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-xs bg-[rgba(255,251,241,0.22)] font-extrabold"
        aria-hidden="true"
      >
        {TYPE_ICONS[type] || TYPE_ICONS.info}
      </span>
      <span className="flex-1">{message}</span>
      {onClose && (
        <button
          type="button"
          className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-xs border-0 bg-transparent text-[22px] font-bold text-inherit transition-colors hover:bg-[rgba(255,251,241,0.18)] cursor-pointer"
          onClick={onClose}
          aria-label="Tutup notifikasi"
        >
          ×
        </button>
      )}
    </div>
  );
}
