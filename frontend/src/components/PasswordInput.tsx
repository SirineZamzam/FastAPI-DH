import { useState } from "react";

type PasswordInputProps = {
  id: string;
  label: string;
  placeholder?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
};

function PasswordInput({
  id,
  label,
  placeholder,
  value,
  onChange,
  error,
}: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>

      <div className="password-wrapper">
        <input
          id={id}
          name={id}
          type={showPassword ? "text" : "password"}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required
          className={error ? "input-error" : ""}
        />

        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="password-toggle"
        >
          {showPassword ? "Hide" : "Show"}
        </button>
      </div>

      {error && <p className="field-error"><span className="error-icon">i</span>{error}</p>}
    </div>
  );
}

export default PasswordInput;