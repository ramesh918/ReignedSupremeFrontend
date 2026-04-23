import { ComponentPropsWithoutRef, forwardRef, CSSProperties } from "react";
import { IconButton } from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";

type InputProps = {
  type?: string;
  label: string;
  id: string;
  error?: boolean;
  showPassword?: boolean;
  toggleShowPassword?: () => void;
} & ComponentPropsWithoutRef<"input">;

const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { type = "text", label, id, error, showPassword, toggleShowPassword, ...props },
  ref
) {
  const inputStyle: CSSProperties = {
    flex: "1",
    minWidth: "300px",
    padding: "5px",
    border: error ? "2px solid red" : "2px solid #ccc",
    borderRadius: "4px",
  };

  const containerStyle: CSSProperties = {
    display: "flex",
    alignItems: "center",
    marginBottom: "8px",
    position: "relative",
  };

  const iconButtonStyle: CSSProperties = {
    position: "absolute",
    right: "10px",
    padding: "5px",
  };

  return (
    <div style={containerStyle}>
      <label htmlFor={id} style={{ minWidth: "100px", marginRight: "8px" }}>
        {label}
      </label>
      <input
        type={type}
        id={id}
        name={id}
        {...props}
        style={inputStyle}
        ref={ref}
      />
      {toggleShowPassword && (
        <IconButton
          onClick={toggleShowPassword}
          style={iconButtonStyle}
          edge="end"
        >
          {showPassword ? <VisibilityOff /> : <Visibility />}
        </IconButton>
      )}
    </div>
  );
});

export default Input;
