import { FC, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Modal from "@mui/material/Modal";
import Form, { FormHandle } from "../UI/Form";
import Input from "../UI/Input";
import Button from "../UI/Button";
import axios from "axios";
import { useSelector } from "react-redux";
import moment from "moment";
import {
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
} from "@mui/material";
import buttonStyles from "../UI/Button.module.css";
import { Goal } from "../../store/goalsSlice";



type AddMonthlyGoalProp = {
  isAddMonthlyGoalOpen: boolean;
  closePopup: () => void;
  getList: (id:string) => void;
  listOfGoals: Goal[];
  goalId: string;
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

const AddMonthlyGoalModal: FC<AddMonthlyGoalProp> = ({
  isAddMonthlyGoalOpen,
  closePopup,
  getList,
  listOfGoals,
  goalId,
  onSuccess,
  onFailure,
}: AddMonthlyGoalProp) => {
  const [selectedGoal, setSelectedGoal] = useState<string>(goalId);
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>(
    (state) => state.auth.token
  );
  const handleClose = () => closePopup();

  const customRef = useRef<FormHandle>(null);

  async function handleSave(data: unknown) {
    const extractedData = data as {
      title: string,
      description: string,
      startDate: string,
      targetDate: string,
      goalId: string
    };

    const startDate = moment(extractedData.startDate);

    // Add 30 days to the startDate to get the targetDate
    const targetDate = startDate.clone().add(30, 'days');
  
    // Format the dates to display them (optional)
   
    const formattedTargetDate = targetDate.format('YYYY-MM-DDTHH:mm');
    extractedData.goalId = selectedGoal;
    extractedData.targetDate = formattedTargetDate
    console.log(extractedData);

    try {
      const response = await axios.post(
        "http://localhost:3000/monthlyGoals",
        extractedData,
        {
          headers: {
            Authorization: `${token}`, // Assuming token is defined
          },
        }
      );

      if (response.status === 201 || response.status === 200) {
        customRef.current?.clear(); // Clear the form
        

        onSuccess(true, "MonthlyGoal Created Successfully!")

        getList(selectedGoal);
        closePopup()
        
      }
    } catch (error) {
      console.error("Error creating MonthlyGoal:", error);

      let errorMessage = "MonthlyGoal Creation Failed";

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

  const handleGoalChange = (event: SelectChangeEvent<{ value: unknown }>) => {
    setSelectedGoal(event.target.value as string);
  };

  return (
    
      <Modal
        open={isAddMonthlyGoalOpen}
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
            Add Monthly Goal
          </Typography>
          <Form onSave={handleSave} ref={customRef}>
            <Input type="text" label="Title" id="title" />
            <Input type="text" label="Description" id="description" />
            <Input type="datetime-local" label="StartDate" id="startDate" />
          
          { (!goalId || goalId === "choose") && <FormControl fullWidth sx={{ mt: 2 }}>
              <InputLabel id="choice-label" sx={{ color: "white" }}>
                Goal
              </InputLabel>
              <Select
                labelId="choice-label"
                id="goalId"
                value={selectedGoal}
                onChange={handleGoalChange}
                label="goal"
                sx={{
                  border: "1px solid white",
                  color: "white",
                  width: "100%",
                  height: "40px",
                }}
              >
                {listOfGoals.map((goal) => (
                  <MenuItem value={goal._id}>{goal.goal}</MenuItem>
                ))}
              </Select>
            </FormControl>}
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

export default AddMonthlyGoalModal;
