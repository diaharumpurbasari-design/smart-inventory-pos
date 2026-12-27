export default function StatCard({ title, value, subtitle, icon: Icon }) {
  return (
    <div className="bg-white border border-zinc-200/90 rounded-xl p-5 shadow-[0_4px_20px_-2px_rgba(9,9,11,0.06),0_2px_6px_-1px_rgba(9,9,11,0.03)] hover:shadow-[0_10px_28px_-4px_rgba(9,9,11,0.1)] hover:-translate-y-0.5 hover:border-zinc-300 transition-all duration-200 ease-out">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
          {title}
        </span>
        {Icon && (
          <span className="w-8 h-8 rounded-lg bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-700">
            <Icon className="w-4 h-4" />
          </span>
        )}
      </div>
      <div className="text-2xl sm:text-3xl font-semibold text-zinc-950 tracking-tight tabular-nums mb-1">
        {value}
      </div>
      {subtitle && <p className="text-xs text-zinc-500 m-0">{subtitle}</p>}
    </div>
  );
}
