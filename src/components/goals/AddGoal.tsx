import { FC, useRef } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Modal from "@mui/material/Modal";
import Form, { FormHandle } from "../UI/Form";
import Input from "../UI/Input";
import Button from "../UI/Button";
import axios from "axios";
import { useSelector } from "react-redux";
import buttonStyles from "../UI/Button.module.css";
import moment from 'moment';
type AddGoalProp = {
  isAddGoalOpen: boolean;
  closePopup: () => void;
  getList: (id: string) => void;
  selectedChoice: string;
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

const AddGoalModal: FC<AddGoalProp> = ({
  isAddGoalOpen,
  closePopup,
  getList,
  selectedChoice,
  onSuccess,
  onFailure,
}: AddGoalProp) => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>(
    (state) => state.auth.token
  );
  const handleClose = () => closePopup();

  const customRef = useRef<FormHandle>(null);

  async function handleSave(data: unknown) {
    const extractedData = data as {
      title: string;
      description: string;
      startDate: string;
      choiceId: string;
      targetDate: string;
    };
    extractedData.choiceId = selectedChoice;
    console.log(extractedData);

    const date1 = moment(extractedData.startDate);
    const date2 = moment(extractedData.targetDate);

if (date2.isBefore(date1))
  {
    onFailure(true,"Target date must be > start date")
    return 
  }



    try {
      const response = await axios.post(
        "http://localhost:3000/goals",
        extractedData,
        {
          headers: {
            Authorization: `${token}`, // Assuming token is defined
          },
        }
      );

      if (response.status === 201 || response.status === 200) {
        customRef.current?.clear(); // Clear the form
  
        onSuccess(true, "Goal Created Successfully!")

        getList(selectedChoice);
        closePopup()
      }
    } catch (error) {
      console.error("Error creating goal:", error);

      let errorMessage = "Goal Creation Failed!";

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
        open={isAddGoalOpen}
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
            Add Goal
          </Typography>
          <Form onSave={handleSave} ref={customRef}>
            <Input type="text" label="Goal" id="goal" />
            <Input type="text" label="Description" id="description" />
            <Input type="datetime-local" label="StartDate" id="startDate" />
            <Input type="datetime-local" label="TargetDate" id="targetDate" />
            <p>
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
            </p>
          </Form>
        </Box>
      </Modal>
    
  );
};

export default AddGoalModal;
