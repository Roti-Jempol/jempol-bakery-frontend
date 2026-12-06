import Card from './Card';
import { cn } from '@/lib/utils';

/**
 * Kartu ringkasan metrik tunggal (label + nilai besar) untuk Dashboard dan Rekap.
 */
export default function SummaryCard({ label, value, className = '' }) {
  return (
    <Card padding="md" className={cn('flex flex-col gap-2', className)}>
      <span className="text-[15px] font-bold text-brown-medium">{label}</span>
      <strong className="text-[24px] font-black leading-[1.15] text-brown-dark sm:text-[28px]">
        {value}
      </strong>
    </Card>
  );
}
