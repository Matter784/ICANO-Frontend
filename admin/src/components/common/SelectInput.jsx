export default function SelectInput({
  label,
  name,
  value,
  onChange,
  options,
  required,
  error,
  className = '',
  hint,
}) {
  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={name}
          className="mb-1.5 block text-sm font-medium text-surface-700"
        >
          {label}
          {required && <span className="text-red-500"> *</span>}
        </label>
      )}
      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        className={`
          w-full rounded-lg border px-4 py-2.5 text-sm text-surface-800
          focus:outline-none focus:ring-2
          ${
            error
              ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
              : 'border-surface-300 focus:border-brand-500 focus:ring-brand-500/20'
          }
        `}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {hint && !error && (
        <p className="mt-1 text-xs text-surface-400">{hint}</p>
      )}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
