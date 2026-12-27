import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';

export default function SortHeader({ column, label, sort, onSort, className = '' }) {
  const active = sort?.column === column;

  return (
    <th
      onClick={() => onSort(column)}
      className={`select-none cursor-pointer group hover:text-[#4A3323] transition-colors ${className}`}
      title={`Urutkan berdasarkan ${label}`}
    >
      <span className="inline-flex items-center gap-1.5">
        <span>{label}</span>
        {active ? (
          sort.dir === 'asc' ? (
            <ArrowUp className="w-3.5 h-3.5 text-[#7A4F32]" />
          ) : (
            <ArrowDown className="w-3.5 h-3.5 text-[#7A4F32]" />
          )
        ) : (
          <ArrowUpDown className="w-3 h-3 text-[#CBB7A2] group-hover:text-[#8D5E3C] transition-colors" />
        )}
      </span>
    </th>
  );
}
