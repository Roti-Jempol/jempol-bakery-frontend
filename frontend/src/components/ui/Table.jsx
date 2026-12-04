import styles from './Table.module.css';

/**
 * Tabel sederhana dengan header huruf kapital halus dan pemisah baris tipis.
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
    <div className={[styles.wrapper, className].filter(Boolean).join(' ')}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className={[styles.th, col.align ? styles[col.align] : '']
                  .filter(Boolean)
                  .join(' ')}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className={styles.emptyCell}>
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, idx) => {
              const key = row[rowKey] ?? idx;
              return (
                <tr key={key} className={styles.tr}>
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={[styles.td, col.align ? styles[col.align] : '']
                        .filter(Boolean)
                        .join(' ')}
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
