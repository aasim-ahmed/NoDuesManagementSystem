import { forwardRef, useState } from "react";
import { Eye, EyeOff, ChevronDown } from "lucide-react";

export function Field({ label, error, hint, htmlFor, children, className = "" }) {
  return (
    <div className={className}>
      {label && <label htmlFor={htmlFor} className="label">{label}</label>}
      {children}
      {error ? <p className="mt-1.5 text-xs text-red-600">{error}</p> : hint && <p className="mt-1.5 text-xs text-ink-500">{hint}</p>}
    </div>
  );
}

export const Input = forwardRef(function Input({ label, error, hint, className = "", id, name, icon: Icon, ...props }, ref) {
  const fid = id || name;
  return (
    <Field label={label} error={error} hint={hint} htmlFor={fid} className={className}>
      <div className="relative">
        {Icon && <Icon size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />}
        <input ref={ref} id={fid} name={name} className={`input ${Icon ? "pl-10" : ""} ${error ? "input-error" : ""}`} {...props} />
      </div>
    </Field>
  );
});

export function PasswordInput({ label = "Password", error, hint, className = "", id, name = "password", ...props }) {
  const [show, setShow] = useState(false);
  const fid = id || name;
  return (
    <Field label={label} error={error} hint={hint} htmlFor={fid} className={className}>
      <div className="relative">
        <input id={fid} name={name} type={show ? "text" : "password"} className={`input pr-11 ${error ? "input-error" : ""}`} {...props} />
        <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-ink-400 hover:text-ink-700">
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </Field>
  );
}

export function Select({ label, error, hint, className = "", id, name, options = [], placeholder, ...props }) {
  const fid = id || name;
  return (
    <Field label={label} error={error} hint={hint} htmlFor={fid} className={className}>
      <div className="relative">
        <select id={fid} name={name} className={`input appearance-none pr-10 ${error ? "input-error" : ""} ${props.value === "" ? "text-ink-400" : ""}`} {...props}>
          {placeholder !== undefined && <option value="" disabled>{placeholder}</option>}
          {options.map((o) => {
            const v = typeof o === "object" ? o.value : o;
            const l = typeof o === "object" ? o.label : o;
            return <option key={v} value={v} className="text-ink-900">{l}</option>;
          })}
        </select>
        <ChevronDown size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
      </div>
    </Field>
  );
}

export function Textarea({ label, error, hint, className = "", id, name, ...props }) {
  const fid = id || name;
  return (
    <Field label={label} error={error} hint={hint} htmlFor={fid} className={className}>
      <textarea id={fid} name={name} className={`input min-h-[110px] resize-y ${error ? "input-error" : ""}`} {...props} />
    </Field>
  );
}
