export default function Field({
  label,
  name,
  errors = {},
  help,
  children,
  className = '',
  required = false,
}) {
  const error = errors?.[name]?.[0];

  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={name}
          className="block text-xs font-bold text-[#6E4C36] mb-1.5"
        >
          {label}
          {required && <span className="text-[#C85A79] ml-0.5">*</span>}
        </label>
      )}
      {children}
      {error && (
        <p className="mt-1.5 text-xs font-semibold text-[#8A3B54] bg-[#FFF0F4] border border-[#F7C2D1] rounded-lg px-2.5 py-1">
          {error}
        </p>
      )}
      {!error && help && (
        <p className="mt-1 text-[11px] font-medium text-[#A48A72]">{help}</p>
      )}
    </div>
  );
}

export const inputClass = (hasError) =>
  `w-full h-10 px-3.5 rounded-xl border text-sm bg-[#FFFBF5] text-[#4A3323] placeholder:text-[#C1AD99] focus:outline-none focus:bg-white transition-all ${
    hasError
      ? 'border-[#E28AA3] ring-2 ring-[#FFD6E0]'
      : 'border-[#E8DDD0] focus:border-[#A47B5B] focus:ring-2 focus:ring-[#FFE7B3]/50'
  } disabled:bg-[#F5EFE6] disabled:text-[#A48A72] disabled:cursor-not-allowed`;
