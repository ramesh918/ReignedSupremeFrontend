import  { FC,  useRef } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Modal from "@mui/material/Modal";
import Form, { FormHandle } from "../UI/Form";
import Input from "../UI/Input";
import Button from "../UI/Button";
import axios from "axios";
import { useSelector } from "react-redux";
import buttonStyles from "../UI/Button.module.css";
type AddChoiceProp = {
  isAddChoiceOpen: boolean;
  closePopup: () => void;
  getList: () => void;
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
  interface AuthState {
    token: null | string;
  }

const AddChoiceModal: FC<AddChoiceProp> = ({
  isAddChoiceOpen,
  closePopup,
  getList,
  onFailure,
  onSuccess
}: AddChoiceProp) => {

  const token = useSelector<{ auth: AuthState }, AuthState["token"]>(
    (state) => state.auth.token
  );
  const handleClose = () => closePopup()

 
  const customRef = useRef<FormHandle>(null);

  async function handleSave(data: unknown) {
    const extractedData = data as {
        become: string
    };
    console.log(extractedData);
  
    try {
      const response = await axios.post(
        "http://localhost:3000/choices",
         extractedData,
        {
          headers: {
            Authorization: `${token}` // Assuming token is defined
          }
        }
      );
    
      if (response.status === 201) {
        console.log("Choice created successfully!");
        customRef.current?.clear(); // Clear the form
        onSuccess(true, "Choice Created Successfully!")
        getList();
        closePopup()
      }
    } catch (error) {
      console.error("Error creating choice:", error);

      let errorMessage = "Choice Creation Failed";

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

      onFailure(true,errorMessage)
    }
    
  }




  return (
  
      <Modal
        open={isAddChoiceOpen}
        onClose={closePopup}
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
            Add Choice
          </Typography>
          <Form onSave={handleSave} ref={customRef}>

            <Input type="text" label="Become" id="become" />
            <p>
            <Button className={buttonStyles.submitButton}>Submit</Button>
              <Button onClick={handleClose} className={buttonStyles.closeButton}> Close</Button>
            </p>
          </Form>
        </Box>
      </Modal>
  
  );
};

export default AddChoiceModal;
