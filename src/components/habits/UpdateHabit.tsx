import { FC, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Modal from "@mui/material/Modal";
import Form, { FormHandle } from "../UI/Form";
import Input from "../UI/Input";
import Button from "../UI/Button";
import axios from "axios";
import { useSelector } from "react-redux";
import buttonStyles from "../UI/Button.module.css";

type UpdateHabitProp = {
  isUpdateHabitOpen: boolean;
  closePopup: () => void;
  getList: (id: string) => void;
  existingHabit: {
    _id: string;
    title: string;
    description: string;
    startTime: string;
    endTime: string;
    weeklyGoalId: string;
    plannedPeriodInMinutes:number;
    location: string;
    isDone: boolean;
  };
  onSuccess: (status: boolean, message: string) => void;
  onFailure: (status: boolean, message: string) => void;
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

const UpdateHabitModal: FC<UpdateHabitProp> = ({
  isUpdateHabitOpen,
  closePopup,
  getList,
  existingHabit,
  onSuccess,
  onFailure,
}: UpdateHabitProp) => {

  const token = useSelector<{ auth: AuthState }, AuthState["token"]>(
    (state) => state.auth.token
  );

  const formatDateTimeLocal = (date: string) => {
    if (!date) return "";
    const d = new Date(date);
    const pad = (num: number) => String(num).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };
  const [formValues, setFormValues] = useState({
    title: existingHabit.title,
    description: existingHabit.description,
    startTime: formatDateTimeLocal(existingHabit.startTime),
    endTime: formatDateTimeLocal(existingHabit.endTime),
    plannedPeriodInMinutes: existingHabit.plannedPeriodInMinutes,
    isDone: existingHabit.isDone,
    location: existingHabit.location,
    weeklyGoalId: existingHabit.weeklyGoalId,
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value, type, checked } = e.target;
    setFormValues((prevValues) => ({
      ...prevValues,
      [id]: type === "checkbox" ? checked :  value 
    }));
  };




  const handleClose = () => closePopup();
  const customRef = useRef<FormHandle>(null);
  async function handleSave(data: unknown) {
    const extractedData = data as {
        title: string;
        description: string;
        startTime: string;
        endTime: string;
        weeklyGoalId: string;
        plannedPeriodInMinutes:number;
        location: string;
        isDone: boolean;
    };
    console.log("extractedData", extractedData);
    
    extractedData.weeklyGoalId = existingHabit.weeklyGoalId;
    extractedData.isDone = extractedData?.isDone && (extractedData.isDone).toString() === "on" ? true: false


    try {
      const response = await axios.put(
        `http://localhost:3000/habits/${existingHabit._id}`,
        extractedData,
        {
          headers: {
            Authorization: `${token}`, // Assuming token is defined
          },
        }
      );

      if (response.status === 201 || response.status === 200) {
        customRef.current?.clear(); // Clear the form
    
        onSuccess(true, "Habit Updated Successfully!");
        getList(existingHabit.weeklyGoalId);
        closePopup();
      }
    } catch (error) {
      console.error("Error updating Habit:", error);

      let errorMessage = "Habit Updation Failed";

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
        open={isUpdateHabitOpen}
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
            Update Habit
          
          </Typography>
          <Form onSave={handleSave} ref={customRef}>
            <Input
              type="text"
              label="Title"
              id="title"
              value={formValues.title}
              onChange={handleInputChange}
            />
            <Input
              type="text"
              label="Description"
              id="description"
              value={formValues.description}
              onChange={handleInputChange}
            />
               <Input
              type="text"
              label="Location"
              id="location"
              value={formValues.location}
              onChange={handleInputChange}
            />
             <Input
              type="number"
              label="plannedPeriodInMinutes"
              id="plannedPeriodInMinutes"
              value={formValues.plannedPeriodInMinutes}
              onChange={handleInputChange}
            />
            <Input
              type="datetime-local"
              label="StartTime"
              id="startTime"
              value={formValues.startTime}
              onChange={handleInputChange}
            />
            <Input
              type="datetime-local"
              label="EndTime"
              id="endTime"
              value={formValues.endTime}
              onChange={handleInputChange}
            />
            <Input
              type="checkbox"
              label="IsDone"
              id="isDone"
              checked={formValues.isDone}
              onChange={handleInputChange}
            />
            <p>
              <Button className={buttonStyles.submitButton}>Submit</Button>
              <Button onClick={handleClose} className={buttonStyles.closeButton}> Close</Button>
            </p>
          </Form>
        </Box>
      </Modal>
      
    
  );
};

export default UpdateHabitModal;
