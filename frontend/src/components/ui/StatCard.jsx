const ACCENT_STYLES = {
  sage: 'bg-[#DFF0E5] border-[#BFE0CA] text-[#3C694B]',
  sky: 'bg-[#E1EEF9] border-[#B4CEE8] text-[#355A7D]',
  blush: 'bg-[#FDE4EC] border-[#F2BDCE] text-[#9E4A65]',
  choco: 'bg-[#F3EAE2] border-[#DCC8B6] text-[#7A5642]',
  butter: 'bg-[#FFF2CC] border-[#F5DCA3] text-[#7A5934]',
  latte: 'bg-[#F4EBE1] border-[#E0D1C0] text-[#6E4C36]',
  cream: 'bg-[#FAF3E8] border-[#E8D8C3] text-[#7A4F32]',
};

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = 'butter',
  delay = 0,
}) {
  return (
    <div
      className="group h-full flex flex-col justify-between card-soft rounded-2xl p-5 hover:-translate-y-1 animate-pop-in"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-center justify-between gap-3 mb-3">
        <span className="text-[11px] font-extrabold text-[#9A7E66] uppercase tracking-wider">
          {title}
        </span>
        {Icon && (
          <span
            className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-transform duration-200 group-hover:scale-105 shrink-0 ${ACCENT_STYLES[accent] || ACCENT_STYLES.butter}`}
          >
            <Icon className="w-4 h-4" />
          </span>
        )}
      </div>
      <div>
        <div className="text-2xl sm:text-3xl font-bold text-[#4A3323] tracking-tight tabular-nums mb-1 font-['Fredoka']">
          {value}
        </div>
        {subtitle && <p className="text-xs font-medium text-[#9A7E66] m-0">{subtitle}</p>}
      </div>
    </div>
  );
}
