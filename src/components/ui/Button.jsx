import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  [
    'inline-flex w-auto items-center justify-center gap-2 whitespace-nowrap border font-sans font-semibold tracking-[-0.005em] leading-[1.2]',
    'transition-all duration-150 ease-out select-none cursor-pointer',
    'hover:-translate-y-px hover:shadow-btn-hover',
    'active:translate-y-0 active:scale-[0.985] active:shadow-btn-active',
    'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-55 disabled:shadow-none disabled:translate-y-0',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brown-dark focus-visible:ring-offset-2 focus-visible:ring-offset-cream',
  ].join(' '),
  {
    variants: {
      variant: {
        primary:
          'border-[#BC7F0C]/40 bg-gradient-to-b from-[#F6C14B] to-honey text-brown-darker shadow-[0_1px_2px_rgba(75,42,22,0.08),inset_0_1px_0_rgba(255,255,255,0.42)] hover:border-[#AA7008]/55 hover:from-honey hover:to-honey-hover',
        dark:
          'border-brown-darker bg-gradient-to-b from-[#56311B] to-brown-dark text-cream-card shadow-[0_2px_6px_rgba(55,29,14,0.16),inset_0_1px_0_rgba(255,255,255,0.14)] hover:from-brown-dark hover:to-brown-darker',
        outline:
          'border-brown-medium/25 bg-cream-card/95 text-brown-darker shadow-[0_1px_2px_rgba(55,29,14,0.05)] hover:border-brown-medium/45 hover:bg-honey-pale',
        secondary:
          'border-brown-medium/25 bg-cream-card/95 text-brown-darker shadow-[0_1px_2px_rgba(55,29,14,0.05)] hover:border-brown-medium/45 hover:bg-honey-pale',
        danger:
          'border-status-error-border bg-gradient-to-b from-[#C04439] to-status-error text-cream-card shadow-[0_1px_3px_rgba(150,46,37,0.2),inset_0_1px_0_rgba(255,255,255,0.16)] hover:from-status-error hover:to-status-error-border',
        ghost:
          'border-transparent bg-transparent text-brown-dark shadow-none hover:bg-honey-pale hover:shadow-none',
      },
      size: {
        sm: 'min-h-[34px] rounded-xs px-3.5 py-1.5 text-[13.5px]',
        md: 'min-h-[40px] rounded-btn px-[18px] py-[9px] text-[14.5px]',
        lg: 'min-h-[44px] rounded-btn px-[22px] py-2.5 text-[15px]',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

/**
 * Tombol standar Jempol Bakery berbasis shadcn/ui (cva + Radix Slot).
 * Varian: 'primary', 'secondary' / 'outline', 'dark', 'danger', 'ghost'.
 */
const Button = React.forwardRef(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      fullWidth = false,
      type = 'button',
      disabled = false,
      loading = false,
      asChild = false,
      className = '',
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : 'button';

    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : type}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        className={cn(
          buttonVariants({ variant, size }),
          fullWidth && 'w-full',
          loading && 'cursor-wait',
          className
        )}
        {...props}
      >
        {asChild ? (
          children
        ) : (
          <>
            {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {children !== null && children !== undefined && children !== false && children !== '' && (
              <span>{children}</span>
            )}
          </>
        )}
      </Comp>
    );
  }
);
Button.displayName = 'Button';

export default Button;
