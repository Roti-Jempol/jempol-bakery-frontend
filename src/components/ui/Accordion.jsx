import * as AccordionPrimitive from '@radix-ui/react-accordion';
import { Minus, Plus } from 'lucide-react';
import ChatMessageContent from '../../features/chatbot/ChatMessageContent';
import { cn } from '@/lib/utils';

/**
 * Daftar panel lipat (Accordion) berbasis shadcn/ui Radix Accordion:
 * hanya satu item terbuka pada satu waktu dengan tampilan persis acuan (+ / −).
 * @param {{ id?: string|number, question: string, answer: string }[]} items
 */
export default function Accordion({ items = [], defaultOpenIndex = 0, className = '' }) {
  const defaultValue =
    defaultOpenIndex >= 0 && items[defaultOpenIndex]
      ? String(items[defaultOpenIndex].id ?? defaultOpenIndex)
      : undefined;

  return (
    <AccordionPrimitive.Root
      type="single"
      collapsible
      defaultValue={defaultValue}
      className={cn('flex flex-col gap-4', className)}
    >
      {items.map((item, idx) => {
        const value = String(item.id ?? idx);
        return (
          <AccordionPrimitive.Item
            key={value}
            value={value}
            className="overflow-hidden rounded-card border-[1.5px] border-cream-border bg-cream-card shadow-card-sm"
          >
            <AccordionPrimitive.Header className="flex">
              <AccordionPrimitive.Trigger
                className={cn(
                  'group flex w-full items-center justify-between gap-4 bg-transparent px-6 py-5 text-left text-brown-dark transition-colors',
                  'hover:bg-honey-pale focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brown-dark cursor-pointer'
                )}
              >
                <span className="text-[19px] font-extrabold leading-[1.35]">
                  {item.question}
                </span>
                <Plus
                  className="h-5 w-5 shrink-0 stroke-[2.5] text-brown-dark group-data-[state=open]:hidden"
                  aria-hidden="true"
                />
                <Minus
                  className="hidden h-5 w-5 shrink-0 stroke-[2.5] text-brown-dark group-data-[state=open]:inline"
                  aria-hidden="true"
                />
              </AccordionPrimitive.Trigger>
            </AccordionPrimitive.Header>
            <AccordionPrimitive.Content className="overflow-hidden text-[15.5px] text-brown-medium data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down sm:text-[16.5px]">
              <div className="px-6 pb-5 pt-0">
                {typeof item.answer === 'string' ? (
                  <ChatMessageContent text={item.answer} />
                ) : (
                  item.answer
                )}
              </div>
            </AccordionPrimitive.Content>
          </AccordionPrimitive.Item>
        );
      })}
    </AccordionPrimitive.Root>
  );
}
