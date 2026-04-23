import { FC, useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Modal from "@mui/material/Modal";
import Form, { FormHandle } from "../UI/Form";
import Input from "../UI/Input";
import Button from "../UI/Button";
import axios from "axios";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { setUserToken } from "../../store/authSlice";
import buttonStyles from "../UI/Button.module.css";

type SignInProp = {
  isSignInOpen: boolean;
  closePopup: () => void;
  onSuccess: (status:boolean, message: string) => void;
  onFailure: (status:boolean, message: string) => void;
};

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

const SignInModal: FC<SignInProp> = ({
  isSignInOpen,
  closePopup,
  onSuccess,
  onFailure,
}: SignInProp) => {
  const [open, setOpen] = useState(isSignInOpen);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleClose = () => closePopup();

  useEffect(() => {
    setOpen(isSignInOpen);
  }, [isSignInOpen]);

  const customRef = useRef<FormHandle>(null);

  async function handleSave(data: unknown) {
    const extractedData = data as {
      firstName: string;
      lastName: string;
      email: string;
      userName: string;
      password: string;
    };
    console.log(extractedData);

    try {
      const response = await axios.post(
        "http://localhost:3000/login",
        extractedData
      );

      if (response.status === 200) {
        
        console.log("User created successfully!");
        customRef.current?.clear(); // Clear the form
        
        
        
        const { token } = response.data;
        console.log(token);
        dispatch(setUserToken({ token: token }));
        navigate("/choices");
        onSuccess(true, "Login Successful!");
        setOpen(false);
        closePopup()

      }
    } catch (error) {
      // Handle network error or other errors
      console.error("Error creating user:", error);
      let errorMessage = "Login Failed";

      // Check if the error is an Axios error
      if (axios.isAxiosError(error)) {
        if (
          error.response &&
          error.response.data &&
          error.response.data.error
        ) {
          errorMessage = error.response.data.error;
        }
      }
      onFailure(true, errorMessage)
    }
  }

  return (
  
      <Modal
        open={open}
        onClose={handleClose}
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
            Sign In
          </Typography>
          <Form onSave={handleSave} ref={customRef}>
            <Input type="email" label="Email" id="email" />
            <Input type="password" label="Password" id="password" />
            <p>
              <Button className={buttonStyles.submitButton}>Submit</Button>
              <Button
                onClick={handleClose}
                className={buttonStyles.closeButton}
              >
                {" "}
                Close
              </Button>
            </p>
          </Form>
        </Box>
      </Modal>
    
  );
};

export default SignInModal;
