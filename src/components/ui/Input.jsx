const Input = ({ label, type = 'text', value, onChange, placeholder, required, maxLength, step, autoFocus }) => {
  return (
    <label className="block">
      {label && (
        <span className="block text-sm font-semibold text-ink mb-2">
          {label}
        </span>
      )}
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        maxLength={maxLength}
        step={step}
        autoFocus={autoFocus}
        className="w-full"
      />
    </label>
  );
};

export default Input;
