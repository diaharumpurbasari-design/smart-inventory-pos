import { RotateCcw, SlidersHorizontal, X } from 'lucide-react';

/**
 * Reusable GCS-style collapsible parameter filter panel.
 * Place directly inside a `card-soft rounded-2xl` toolbar container below the search row.
 */
export function FilterToggleButton({ open, onToggle, activeCount = 0 }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`inline-flex items-center gap-2 h-9 px-3.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
        open || activeCount > 0
          ? 'bg-[#E1EEF9] border-[#B4CEE8] text-[#355A7D]'
          : 'bg-[#FFFBF5] border-[#E8DDD0] text-[#5C3A23] hover:bg-[#F5EDE4]'
      }`}
    >
      <SlidersHorizontal className="w-3.5 h-3.5" />
      <span>Filter</span>
      {activeCount > 0 && (
        <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#446E96] text-white text-[10px] font-bold tabular-nums">
          {activeCount}
        </span>
      )}
    </button>
  );
}

export default function FilterPanel({ open, onClose, onReset, activeCount = 0, children }) {
  if (!open) return null;

  return (
    <div className="pt-3.5 mt-3.5 border-t border-[#EDE2D5] animate-page-in">
      <div className="flex items-center justify-between mb-3">
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8C7059]">
          Parameter Filter
        </p>
        <div className="flex items-center gap-2">
          {activeCount > 0 && onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-[#9E4A65] hover:bg-[#FDE4EC]/70 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Filter
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-lg text-[#A48B73] hover:text-[#4A3323] hover:bg-[#F5EDE4] transition-colors cursor-pointer"
              aria-label="Tutup panel filter"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {children}
      </div>
    </div>
  );
}

export function FilterField({ label, children }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-[11px] font-bold text-[#7A5E46]">{label}</label>
      {children}
    </div>
  );
}

export const filterControlClass =
  'w-full h-9 px-3 rounded-xl border border-[#E8DDD0] bg-[#FFFBF5] text-xs font-semibold text-[#4A3323] focus:outline-none focus:bg-white focus:border-[#7A5642] focus:ring-2 focus:ring-[#E1EEF9] transition-all cursor-pointer';
