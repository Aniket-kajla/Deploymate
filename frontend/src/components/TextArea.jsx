export function TextArea({ label, error, className = '', id, ...props }) {
  const inputId = id || props.name;
  return (
    <label className="block w-full space-y-1.5" htmlFor={inputId}>
      {label ? (
        <span className="text-sm font-medium text-neutral-700 dark:text-cream-200">{label}</span>
      ) : null}
      <textarea
        id={inputId}
        className={`
          min-h-[120px] w-full resize-y rounded-xl border bg-white/80 px-3.5 py-2.5 text-sm text-neutral-900
          shadow-sm transition placeholder:text-neutral-400 focus:border-mint-500 focus:outline-none
          focus:ring-2 focus:ring-mint-400/40 dark:border-neutral-700 dark:bg-neutral-900/80 dark:text-cream-50
          dark:placeholder:text-neutral-500
          ${error ? 'border-red-400' : 'border-cream-300/80 dark:border-neutral-700'}
          ${className}
        `}
        {...props}
      />
      {error ? <span className="text-xs text-red-600 dark:text-red-400">{error}</span> : null}
    </label>
  );
}
