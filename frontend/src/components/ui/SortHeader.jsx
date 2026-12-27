import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';

export default function SortHeader({ column, label, sort, onSort, className = '' }) {
  const active = sort?.column === column;

  return (
    <th
      onClick={() => onSort(column)}
      className={`select-none cursor-pointer group hover:text-zinc-950 transition-colors ${className}`}
      title={`Urutkan berdasarkan ${label}`}
    >
      <span className="inline-flex items-center gap-1.5">
        <span>{label}</span>
        {active ? (
          sort.dir === 'asc' ? (
            <ArrowUp className="w-3.5 h-3.5 text-zinc-950" />
          ) : (
            <ArrowDown className="w-3.5 h-3.5 text-zinc-950" />
          )
        ) : (
          <ArrowUpDown className="w-3 h-3 text-zinc-300 group-hover:text-zinc-500 transition-colors" />
        )}
      </span>
    </th>
  );
}
