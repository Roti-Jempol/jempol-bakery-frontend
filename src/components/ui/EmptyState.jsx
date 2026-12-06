import Card from './Card';

/**
 * Tampilan keadaan kosong sesuai desain (kotak membulat kuning + judul tebal + pesan bantu).
 */
export default function EmptyState({
  badge = '0',
  title = 'Belum ada data',
  description = '',
  action = null,
  inCard = true,
}) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 px-4 py-10 text-center">
      <div
        className="mb-2 inline-flex h-[88px] min-w-[88px] items-center justify-center rounded-modal border-[1.5px] border-cream-border bg-honey-light px-4 text-[28px] font-extrabold text-brown-dark"
        aria-hidden="true"
      >
        {badge}
      </div>
      <h3 className="text-[24px] font-extrabold text-brown-dark sm:text-[28px]">
        {title}
      </h3>
      {description && (
        <p className="max-w-[480px] text-[17px] text-brown-medium">
          {description}
        </p>
      )}
      {action && (
        <div className="mt-4 flex flex-wrap justify-center gap-3">{action}</div>
      )}
    </div>
  );

  if (!inCard) return content;

  return <Card padding="lg">{content}</Card>;
}
