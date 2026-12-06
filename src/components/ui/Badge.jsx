import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold tracking-wide transition-colors',
  {
    variants: {
      variant: {
        default: 'border-honey-border/40 bg-honey-pale text-brown-darker',
        honey: 'border-honey-border/50 bg-honey text-brown-darker',
        dark: 'border-brown-darker bg-brown-dark text-cream-card',
        outline: 'border-cream-border bg-cream-card text-brown-medium',
        destructive: 'border-status-error/30 bg-status-error-bg text-status-error',
        success: 'border-status-success/30 bg-status-success-bg text-status-success',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export default function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
