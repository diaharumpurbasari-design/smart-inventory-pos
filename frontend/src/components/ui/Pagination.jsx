import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ meta, onPageChange, perPage, onPerPageChange }) {
  if (!meta || meta.total === 0) return null;

  const { current_page: page, last_page: lastPage } = meta;
  const start = Math.max(1, Math.min(page - 2, lastPage - 4));
  const end = Math.min(lastPage, start + 4);
  const pages = [];
  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-t border-zinc-200 bg-zinc-50/60">
      <div className="flex items-center gap-3 text-xs text-zinc-500 tabular-nums">
        <span>
          Menampilkan <strong className="text-zinc-900">{meta.from}</strong>–
          <strong className="text-zinc-900">{meta.to}</strong> dari{' '}
          <strong className="text-zinc-900">{meta.total}</strong> data
        </span>
        {onPerPageChange && (
          <select
            value={perPage}
            onChange={(e) => onPerPageChange(Number(e.target.value))}
            className="h-7 px-2 rounded-md border border-zinc-200 bg-white text-xs text-zinc-700 focus:outline-none focus:border-zinc-900 cursor-pointer"
            aria-label="Jumlah data per halaman"
          >
            {[10, 25, 50].map((n) => (
              <option key={n} value={n}>
                {n} / hal
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => page > 1 && onPageChange(page - 1)}
          disabled={page <= 1}
          className="w-8 h-8 rounded-lg border border-zinc-200 bg-white flex items-center justify-center text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
          aria-label="Halaman sebelumnya"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => p !== page && onPageChange(p)}
            className={`min-w-8 h-8 px-2.5 rounded-lg text-xs font-medium tabular-nums transition-colors cursor-pointer ${
              p === page
                ? 'bg-zinc-950 text-white border border-zinc-950'
                : 'bg-white text-zinc-700 border border-zinc-200 hover:bg-zinc-100'
            }`}
          >
            {p}
          </button>
        ))}

        <button
          type="button"
          onClick={() => page < lastPage && onPageChange(page + 1)}
          disabled={page >= lastPage}
          className="w-8 h-8 rounded-lg border border-zinc-200 bg-white flex items-center justify-center text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
          aria-label="Halaman berikutnya"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
