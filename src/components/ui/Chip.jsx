import { cn } from '@/lib/utils';

/**
 * Tombol filter kategori dengan tampilan persis acuan (tinggi 34px, radius 8px).
 */
export default function Chip({
  children,
  active = false,
  onClick,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'inline-flex h-[34px] min-h-[34px] items-center justify-center whitespace-nowrap rounded-[8px] border px-[13px] font-sans text-[13.5px] font-semibold transition-all duration-150 cursor-pointer',
        active
          ? 'border-brown-darker bg-brown-dark text-cream-card shadow-[0_2px_6px_rgba(55,29,14,0.14)]'
          : 'border-[rgba(123,74,42,0.22)] bg-cream-card text-brown-dark hover:border-[rgba(123,74,42,0.42)] hover:bg-honey-pale',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
