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
          className="block text-xs font-semibold text-zinc-700 mb-1.5"
        >
          {label}
          {required && <span className="text-zinc-950 ml-0.5">*</span>}
        </label>
      )}
      {children}
      {error && (
        <p className="mt-1.5 text-xs font-medium text-zinc-950 bg-zinc-100 border border-zinc-300 rounded-md px-2.5 py-1">
          {error}
        </p>
      )}
      {!error && help && (
        <p className="mt-1 text-[11px] text-zinc-500">{help}</p>
      )}
    </div>
  );
}

export const inputClass = (hasError) =>
  `w-full h-10 px-3 rounded-lg border text-sm bg-white text-zinc-950 placeholder:text-zinc-400 focus:outline-none transition-colors ${
    hasError
      ? 'border-zinc-950 ring-1 ring-zinc-950/20'
      : 'border-zinc-200 focus:border-zinc-900'
  } disabled:bg-zinc-100 disabled:text-zinc-500 disabled:cursor-not-allowed`;
