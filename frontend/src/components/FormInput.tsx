type FormInputProps = {
  id: string;
  label: string;
  type?: string;
  placeholder?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  required?: boolean;
  min?: string;
  max?: string;
};

function FormInput({
  id,
  label,
  type = "text",
  placeholder,
  value,
  onChange,
  error,
  required = false,
  min,
  max,
}: FormInputProps) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>

      <input
        id={id}
        name={id}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        min={min}
        max={max}
        className={error ? "input-error" : ""}
      />

      {error && <p className="field-error"><span className="error-icon">i</span>{error}</p>}
    </div>
  );
}

export default FormInput;