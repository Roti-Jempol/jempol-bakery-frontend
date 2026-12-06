import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './Dialog';
import { cn } from '@/lib/utils';

const SIZE_CLASSES = {
  sm: 'max-w-[440px]',
  md: 'max-w-[560px]',
  lg: 'max-w-[720px]',
};

/**
 * Dialog modal di tengah layar berbasis shadcn/ui Radix Dialog dengan tampilan persis acuan.
 */
export default function Modal({
  isOpen,
  onClose,
  title,
  description = '',
  children,
  footer = null,
  size = 'md',
}) {
  return (
    <Dialog
      open={Boolean(isOpen)}
      onOpenChange={(open) => {
        if (!open) onClose?.();
      }}
    >
      <DialogContent className={cn(SIZE_CLASSES[size] || SIZE_CLASSES.md)}>
        {(title || description) && (
          <DialogHeader>
            {title && <DialogTitle>{title}</DialogTitle>}
            {description ? (
              <DialogDescription>{description}</DialogDescription>
            ) : (
              <DialogDescription className="sr-only">
                {title || 'Dialog'}
              </DialogDescription>
            )}
          </DialogHeader>
        )}
        <div className="flex flex-col gap-4">{children}</div>
        {footer && <DialogFooter>{footer}</DialogFooter>}
      </DialogContent>
    </Dialog>
  );
}
