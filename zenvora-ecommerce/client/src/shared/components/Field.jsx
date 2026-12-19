import React from 'react';

export function Field({
  label,
  value,
  onChange,
  type = 'text',
  required = true,
  min,
  maxLength,
  placeholder,
  autoComplete,
  disabled = false
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        type={type}
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        min={min}
        maxLength={maxLength}
        placeholder={placeholder}
        autoComplete={autoComplete}
        disabled={disabled}
      />
    </label>
  );
}
