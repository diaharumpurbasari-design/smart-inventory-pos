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
    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-t border-[#EDE2D5] bg-[#FFFBF5]">
      <div className="flex items-center gap-3 text-xs font-medium text-[#8C7059] tabular-nums">
        <span>
          Menampilkan <strong className="text-[#4A3323]">{meta.from}</strong>–
          <strong className="text-[#4A3323]">{meta.to}</strong> dari{' '}
          <strong className="text-[#4A3323]">{meta.total}</strong> data
        </span>
        {onPerPageChange && (
          <select
            value={perPage}
            onChange={(e) => onPerPageChange(Number(e.target.value))}
            className="h-7 px-2 rounded-lg border border-[#E8DDD0] bg-white text-xs font-semibold text-[#6E4C36] focus:outline-none focus:border-[#A47B5B] cursor-pointer"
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

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => page > 1 && onPageChange(page - 1)}
          disabled={page <= 1}
          className="w-8 h-8 rounded-xl border border-[#E8DDD0] bg-white flex items-center justify-center text-[#6E4C36] hover:bg-[#FFF3DF] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
          aria-label="Halaman sebelumnya"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => p !== page && onPageChange(p)}
            className={`min-w-8 h-8 px-2.5 rounded-xl text-xs font-bold tabular-nums transition-all cursor-pointer ${
              p === page
                ? 'bg-[#7A4F32] text-[#FFFBF5] border border-[#7A4F32] shadow-xs'
                : 'bg-white text-[#6E4C36] border border-[#E8DDD0] hover:bg-[#FFF3DF]'
            }`}
          >
            {p}
          </button>
        ))}

        <button
          type="button"
          onClick={() => page < lastPage && onPageChange(page + 1)}
          disabled={page >= lastPage}
          className="w-8 h-8 rounded-xl border border-[#E8DDD0] bg-white flex items-center justify-center text-[#6E4C36] hover:bg-[#FFF3DF] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
          aria-label="Halaman berikutnya"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
