import * as React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const cardVariants = cva(
  'rounded-card border-[1.5px] border-cream-border shadow-card',
  {
    variants: {
      variant: {
        default: 'bg-cream-card text-brown-dark',
        highlight: 'bg-honey-pale text-brown-dark',
        dark: 'border-brown-dark bg-brown-dark text-cream-card shadow-btn',
        honey: 'border-honey-hover bg-honey text-brown-dark shadow-card',
      },
      padding: {
        none: 'p-0',
        sm: 'p-4',
        md: 'p-6',
        lg: 'p-8',
      },
    },
    defaultVariants: {
      variant: 'default',
      padding: 'md',
    },
  }
);

/**
 * Kartu konten berbasis shadcn/ui Card dengan tampilan persis acuan Jempol Bakery.
 */
const Card = React.forwardRef(
  ({ children, variant = 'default', padding = 'md', className = '', ...props }, ref) => (
    <div
      ref={ref}
      className={cn(cardVariants({ variant, padding }), className)}
      {...props}
    >
      {children}
    </div>
  )
);
Card.displayName = 'Card';

export default Card;
