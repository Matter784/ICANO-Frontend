export default function TextInput({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  required,
  icon: Icon,
  error,
  className = '',
  minLength,
  maxLength,
  pattern,
  autoComplete,
  hint,
}) {
  const baseInput =
    'w-full rounded-lg border py-2.5 text-sm text-surface-800 placeholder:text-surface-400 focus:outline-none focus:ring-2';
  const stateClasses = error
    ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
    : 'border-surface-300 focus:border-brand-500 focus:ring-brand-500/20';
  const padding = Icon ? 'pl-10 pr-4' : 'px-4';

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
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-surface-400" />
        )}
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          minLength={minLength}
          maxLength={maxLength}
          pattern={pattern}
          autoComplete={autoComplete}
          className={`${baseInput} ${stateClasses} ${padding}`}
        />
      </div>
      {hint && !error && (
        <p className="mt-1 text-xs text-surface-400">{hint}</p>
      )}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
