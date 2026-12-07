import { useState } from "react";
import { IconEye, IconEyeOff } from "./Icons.jsx";

// COR04: campo de contraseña con botón para mostrar u ocultar lo escrito
export default function PasswordField({ label, hint, ...inputProps }) {
  const [visible, setVisible] = useState(false);

  return (
    <label>
      {label}
      <span className="password-field">
        <input {...inputProps} type={visible ? "text" : "password"} />
        <button
          type="button"
          className="password-toggle"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          title={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
        >
          {visible ? <IconEyeOff /> : <IconEye />}
        </button>
      </span>
      {hint && <small className="field-hint">{hint}</small>}
    </label>
  );
}
