import { useId } from 'react';
import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Kolom pilihan dropdown berbasis shadcn/ui Radix Select dengan palet hangat Jempol Bakery.
 */
export default function Select({
  label,
  options = [],
  placeholder = '',
  error = '',
  helper = '',
  compact = false,
  id,
  name,
  value,
  defaultValue,
  onChange,
  onValueChange,
  disabled = false,
  required = false,
  className = '',
  'aria-label': ariaLabel,
  ...props
}) {
  const generatedId = useId();
  const selectId = id || generatedId;
  const helperId = helper ? `${selectId}-helper` : undefined;
  const errorId = error ? `${selectId}-error` : undefined;
  const describedBy = [errorId, helperId].filter(Boolean).join(' ') || undefined;

  const normalizedOptions = options
    .map((opt) => (typeof opt === 'string' ? { value: opt, label: opt } : opt))
    .filter((opt) => opt && opt.value !== undefined && String(opt.value) !== '');

  const handleValueChange = (nextValue) => {
    onValueChange?.(nextValue);
    onChange?.({ target: { value: nextValue, name } });
  };

  const rootProps = {
    name,
    disabled,
    required,
    onValueChange: handleValueChange,
  };

  if (value !== undefined) {
    rootProps.value = value === '' ? undefined : String(value);
  }
  if (defaultValue !== undefined) {
    rootProps.defaultValue =
      defaultValue === '' ? undefined : String(defaultValue);
  }

  return (
    <div className={cn('flex w-full flex-col gap-2', className)}>
      {label && (
        <label htmlFor={selectId} className="text-[14.5px] font-bold text-brown-dark">
          {label}
          {required && (
            <span className="text-status-error" aria-hidden="true">
              {' '}
              *
            </span>
          )}
        </label>
      )}

      <SelectPrimitive.Root {...rootProps}>
        <SelectPrimitive.Trigger
          id={selectId}
          aria-label={ariaLabel}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={cn(
            'group flex w-full cursor-pointer items-center justify-between gap-2 border bg-cream-card text-left font-sans font-semibold text-brown-dark transition-all duration-150',
            'hover:border-brown-medium/50 hover:bg-honey-pale/35',
            'focus:border-brown-dark focus:outline-none focus:shadow-[0_0_0_3px_rgba(244,185,58,0.28)] focus-visible:ring-0 focus-visible:ring-offset-0',
            'data-[state=open]:border-brown-dark data-[state=open]:shadow-[0_0_0_3px_rgba(244,185,58,0.28)]',
            'disabled:cursor-not-allowed disabled:bg-cream-dark disabled:opacity-75',
            'data-[placeholder]:text-brown-medium/80',
            compact
              ? 'h-[34px] min-h-[34px] rounded-[8px] border-[rgba(123,74,42,0.24)] px-3 text-[13.5px] leading-[1.2]'
              : 'min-h-[42px] rounded-[10px] border-[rgba(123,74,42,0.28)] px-[14px] py-2 text-[15px] leading-[1.4]',
            error && 'border-status-error'
          )}
          {...props}
        >
          <span className="min-w-0 flex-1 truncate">
            <SelectPrimitive.Value placeholder={placeholder} />
          </span>
          <SelectPrimitive.Icon asChild>
            <ChevronDown
              className="h-4 w-4 shrink-0 text-brown-medium transition-transform duration-150 group-data-[state=open]:rotate-180"
              aria-hidden="true"
            />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>

        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            position="popper"
            sideOffset={6}
            className={cn(
              'relative z-[60] max-h-72 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-[12px] border-[1.5px] border-cream-border bg-cream-card text-brown-dark shadow-float',
              'data-[state=open]:animate-in data-[state=closed]:animate-out',
              'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
              'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
              'data-[side=bottom]:slide-in-from-top-1 data-[side=top]:slide-in-from-bottom-1'
            )}
          >
            <SelectPrimitive.ScrollUpButton className="flex cursor-default items-center justify-center border-b border-cream-border/60 bg-cream-card py-1 text-brown-medium">
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            </SelectPrimitive.ScrollUpButton>

            <SelectPrimitive.Viewport className="w-full min-w-[var(--radix-select-trigger-width)] p-1.5">
              <SelectPrimitive.Group>
                {normalizedOptions.map((item) => (
                  <SelectPrimitive.Item
                    key={String(item.value)}
                    value={String(item.value)}
                    disabled={Boolean(item.disabled)}
                    className={cn(
                      'relative flex w-full cursor-pointer select-none items-center rounded-[8px] pl-3 pr-8 font-sans font-semibold text-brown-dark outline-none transition-colors duration-100',
                      compact ? 'py-1.5 text-[13.5px]' : 'py-2 text-[14.5px]',
                      'data-[highlighted]:bg-honey-pale data-[highlighted]:text-brown-darker',
                      'data-[state=checked]:bg-honey/40 data-[state=checked]:font-bold data-[state=checked]:text-brown-darker',
                      'data-[disabled]:pointer-events-none data-[disabled]:opacity-50'
                    )}
                  >
                    <SelectPrimitive.ItemText>
                      {item.label}
                    </SelectPrimitive.ItemText>
                    <span className="absolute right-2.5 flex h-4 w-4 items-center justify-center">
                      <SelectPrimitive.ItemIndicator>
                        <Check
                          className="h-4 w-4 stroke-[2.5] text-brown-darker"
                          aria-hidden="true"
                        />
                      </SelectPrimitive.ItemIndicator>
                    </span>
                  </SelectPrimitive.Item>
                ))}
              </SelectPrimitive.Group>
            </SelectPrimitive.Viewport>

            <SelectPrimitive.ScrollDownButton className="flex cursor-default items-center justify-center border-t border-cream-border/60 bg-cream-card py-1 text-brown-medium">
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </SelectPrimitive.ScrollDownButton>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>

      {error && (
        <p id={errorId} className="text-[15px] font-bold text-status-error" role="alert">
          {error}
        </p>
      )}
      {!error && helper && (
        <p id={helperId} className="text-[15px] text-brown-medium">
          {helper}
        </p>
      )}
    </div>
  );
}
