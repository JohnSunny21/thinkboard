import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

const PasswordInput = ({
  id,
  label,
  value,
  onChange,
  placeholder = "Enter your password",
  autoComplete = "current-password",
  minLength,
  required = true,
  disabled = false,
}) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className="form-control">
      <label className="label" htmlFor={id}>
        <span className="label-text">{label}</span>
      </label>

      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          className="input input-bordered w-full pr-12"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          minLength={minLength}
          required={required}
          disabled={disabled}
        />

        <button
          type="button"
          className="absolute right-3 top-1/2 -translate-y-1/2
            text-base-content/60 hover:text-base-content"
          onClick={() => setVisible((previous) => !previous)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          disabled={disabled}
        >
          {visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
        </button>
      </div>
    </div>
  );
};

export default PasswordInput;
