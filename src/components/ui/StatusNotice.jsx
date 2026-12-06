/**
 * Tampilan status terpusat dengan kotak membulat kuning (dipakai halaman 404 dan Akses Ditolak).
 */
export default function StatusNotice({
  badge,
  title,
  description,
  actions,
}) {
  return (
    <section
      className="flex min-h-[54vh] flex-col items-center justify-center gap-3 px-4 py-10 text-center"
      aria-labelledby="status-title"
    >
      <div
        className="mb-2 flex h-20 w-20 items-center justify-center rounded-[18px] border border-[rgba(217,155,28,0.45)] bg-honey-pale text-[26px] font-extrabold text-brown-darker"
        aria-hidden="true"
      >
        {badge}
      </div>
      <h1 id="status-title" className="text-[28px] font-extrabold text-brown-darker">
        {title}
      </h1>
      <p className="max-w-[440px] text-[17px] text-brown-medium">{description}</p>
      {actions && (
        <div className="mt-3 flex flex-wrap justify-center gap-3">{actions}</div>
      )}
    </section>
  );
}
