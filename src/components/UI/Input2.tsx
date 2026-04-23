import { FC } from "react";
import TextField from "@mui/material/TextField";

type InputProps = {
  type: string;
  label: string;
  id: string;
  error?: boolean;
};

const Input: FC<InputProps> = ({ type, label, id, error }) => {
  return (
    <TextField
      type={type}
      label={label}
      id={id}
      error={error}
      variant="outlined"
      fullWidth
      margin="normal"
      InputLabelProps={{ style: { color: "white" } }}
      InputProps={{
        style: {
          color: "white",
          borderColor: error ? "red" : "white",
        },
      }}
      FormHelperTextProps={{ style: { color: "red" } }}
      sx={{
        "& .MuiOutlinedInput-root.Mui-error .MuiOutlinedInput-notchedOutline": {
          borderColor: "red",
        },
        "& .MuiFormLabel-root.Mui-error": {
          color: "red",
        },
      }}
    />
  );
};

export default Input;
