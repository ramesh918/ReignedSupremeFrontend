import { FC, useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Modal from "@mui/material/Modal";
import Form, { FormHandle } from "../UI/Form";
import Input from "../UI/Input";
// import Input from "../UI/Input2";
import Button from "../UI/Button";
import axios from "axios";
import buttonStyles from "../UI/Button.module.css";


interface SignupData {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  password: string;
  confirmPassword?: string; // Make confirmPassword optional
}
const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 400,
  bgcolor: "#12094f",
  color: "white",
  border: "2px solid white",
  borderRadius: 6,
  boxShadow: 24,
  p: 4,
};

type SignupProp = {
  isSignUpOpen: boolean;
  closePopup: () => void;
  onSuccess: (status: boolean, message: string) => void;
  onFailure: (status: boolean, message: string) => void;
};

const SignupModal: FC<SignupProp> = ({
  isSignUpOpen,
  closePopup,
  onSuccess,
  onFailure
}) => {
  const [open, setOpen] = useState(isSignUpOpen);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formErrors, setFormErrors] = useState({
    firstName: false,
    lastName: false,
    email: false,
    username: false,
    password: false,
    confirmPassword: false,
  });
  const [formValues, setFormValues] = useState({
    firstName: '',
    lastName: '',
    email: '',
    username: '',
    password: '',
    confirmPassword: ''
  });

  useEffect(() => {
    setOpen(isSignUpOpen);
  }, [isSignUpOpen]);

  const customRef = useRef<FormHandle>(null);

  async function handleSave(data: unknown) {
    const extractedData = data as SignupData

    // Basic validation
    const errors = {
      firstName: !extractedData.firstName,
      lastName: !extractedData.lastName,
      email: !extractedData.email,
      username: !extractedData.username,
      password: !extractedData.password,
      confirmPassword: extractedData.password !== extractedData.confirmPassword,
    };
    setFormErrors(errors);
    setFormValues((prevValues) => ({
      ...prevValues,
      confirmPassword: extractedData.confirmPassword ?? '',
    }));

    console.log(extractedData)
    console.log(errors)
    if (Object.values(errors).some((error) => error)) {
      onFailure(true, "Please fill in all fields correctly.");
      return;
    }

    try {
      delete extractedData["confirmPassword"];
      const response = await axios.post(
        "http://localhost:3000/signup",
        extractedData
      );

      if (response.status === 201) {
        // customRef.current?.clear(); // Clear the form
        onSuccess(true, "Signup is Successful, Login Now");
        closePopup();
      }
    } catch (error) {
      console.error("Error creating user:", error);
      let errorMessage = "Signup Failed";

      if (axios.isAxiosError(error)) {
        if (error.response && error.response.data && error.response.data.error) {
          errorMessage = error.response.data.error;
        }
      }
      onFailure(true, errorMessage);
    }
  }

  return (
    <Modal
      open={open}
      aria-labelledby="modal-modal-title"
      aria-describedby="modal-modal-description"
    >
      <Box sx={style}>
        <Typography
          id="modal-modal-title"
          variant="h6"
          component="h2"
          sx={{ textAlign: "center" }}
        >
          Sign Up
        </Typography>
        <Form onSave={handleSave} ref={customRef}>
          <Input
            type="text"
            label="FirstName"
            id="firstName"
            error={formErrors.firstName}
            defaultValue={formValues.firstName}
          />
          <Input
            type="text"
            label="LastName"
            id="lastName"
            error={formErrors.lastName}
            defaultValue={formValues.lastName}
          />
          <Input
            type="email"
            label="Email"
            id="email"
            error={formErrors.email}
            defaultValue={formValues.email}
          />
          <Input
            type="text"
            label="username"  
            id="username"
            error={formErrors.username}
            defaultValue={formValues.username}
          />
          <Input
            type={showPassword ? "text" : "password"}
            label="Password"
            id="password"
            error={formErrors.password}
            defaultValue={formValues.password}
            showPassword={showPassword}
            toggleShowPassword={() => setShowPassword(!showPassword)}
          />
          <Input
            type={showConfirmPassword ? "text" : "password"}
            label="Confirm Password"
            id="confirmPassword"
            error={formErrors.confirmPassword}
            defaultValue={formValues.confirmPassword}
            showPassword={showConfirmPassword}
            toggleShowPassword={() => setShowConfirmPassword(!showConfirmPassword)}
          />
          <p>
            <Button className={buttonStyles.submitButton}>Submit</Button>
            <Button onClick={closePopup} className={buttonStyles.closeButton}>
              Close
            </Button>
          </p>
        </Form>
      </Box>
    </Modal>
  );
};

export default SignupModal;
