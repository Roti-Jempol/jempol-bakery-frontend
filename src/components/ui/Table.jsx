import { cn } from '@/lib/utils';

const ALIGN_CLASSES = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

/**
 * Tabel sederhana bergaya shadcn/ui Table dengan proporsi persis acuan original.
 * @param {{ key: string, label: string, align?: 'left'|'right'|'center', render?: (row: any) => React.ReactNode }[]} columns
 */
export default function Table({
  columns = [],
  data = [],
  rowKey = 'id',
  emptyMessage = 'Belum ada data.',
  className = '',
}) {
  return (
    <div className={cn('w-full overflow-x-auto', className)}>
      <table className="w-full min-w-[540px] border-collapse text-left">
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className={cn(
                  'whitespace-nowrap border-b border-cream-border px-3 py-2.5 text-[12px] font-extrabold uppercase tracking-[0.04em] text-brown-medium sm:px-4 sm:py-3 sm:text-[13px]',
                  ALIGN_CLASSES[col.align] || 'text-left'
                )}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-8 text-center text-[15px] text-brown-medium sm:text-[16px]"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, idx) => {
              const key = row[rowKey] ?? idx;
              const isLast = idx === data.length - 1;
              return (
                <tr key={key}>
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn(
                        'px-3 py-3 align-middle text-[15px] font-medium text-brown-dark sm:p-4 sm:text-[17px]',
                        !isLast && 'border-b border-cream-border',
                        ALIGN_CLASSES[col.align] || 'text-left'
                      )}
                    >
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
