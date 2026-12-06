import logoJempol from '../../assets/images/logo-jempol.png';
import { cn } from '@/lib/utils';

/**
 * Komponen logo Jempol Bakery persis seperti acuan original (tanpa border saat gambar ada, object-contain).
 */
export default function Logo({
  src = logoJempol,
  alt = 'Logo Jempol Bakery',
  size = 'md',
  variant = 'dashed',
  showText = false,
  textTheme = 'dark',
  compact = false,
}) {
  const sizeClass =
    size === 'sm'
      ? compact
        ? 'h-[42px] w-[42px] text-[9px]'
        : 'h-[44px] w-[44px] text-[9px] sm:h-[52px] sm:w-[52px]'
      : size === 'lg'
        ? 'h-[76px] w-[76px] text-[12px] sm:h-[92px] sm:w-[92px]'
        : 'h-[64px] w-[64px] text-[10px]';

  return (
    <div
      className={cn(
        'inline-flex items-center',
        compact ? 'gap-[10px]' : 'gap-3'
      )}
    >
      <div
        className={cn(
          'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full text-center text-brown-dark',
          sizeClass,
          src
            ? 'border-0 bg-transparent'
            : variant === 'solid'
              ? 'border-2 border-cream-border bg-cream-card'
              : 'border-2 border-dashed border-brown-medium bg-cream-card'
        )}
      >
        {src ? (
          <img src={src} alt={alt} className="h-full w-full object-contain" />
        ) : (
          <span className="p-1 font-black leading-[1.15] tracking-[0.02em]">
            LOGO JEMPOL
          </span>
        )}
      </div>
      {showText && (
        <div className="flex flex-col leading-[1.2]">
          <span
            className={cn(
              'font-black',
              compact
                ? 'whitespace-nowrap text-[17px]'
                : 'text-[18px] sm:text-[20px]',
              textTheme === 'light' ? 'text-cream-card' : 'text-brown-dark'
            )}
          >
            Jempol Bakery
          </span>
          <span
            className={cn(
              'font-extrabold uppercase',
              compact
                ? 'whitespace-nowrap text-[9.5px] tracking-[0.04em]'
                : 'text-[10px] tracking-[0.06em] sm:text-[11px]',
              textTheme === 'light' ? 'text-cream-dark' : 'text-brown-medium'
            )}
          >
            ROTI RUMAHAN · SAMARINDA
          </span>
        </div>
      )}
    </div>
  );
}
