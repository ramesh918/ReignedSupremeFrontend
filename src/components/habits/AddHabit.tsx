import { FC, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Modal from "@mui/material/Modal";
import Form, { FormHandle } from "../UI/Form";
import Input from "../UI/Input";
import Button from "../UI/Button";
import { FormControl, InputLabel, Select, MenuItem, SelectChangeEvent } from "@mui/material";
import axios from "axios";
import { useSelector } from "react-redux";
import buttonStyles from "../UI/Button.module.css";
import moment from "moment";

type AddHabitProp = {
  isAddHabitOpen: boolean;
  closePopup: () => void;
  getList: (id: string) => void;
  weeklyGoalId: string;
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

const AddHabitModal: FC<AddHabitProp> = ({
  isAddHabitOpen,
  closePopup,
  getList,
  weeklyGoalId,
  onSuccess,
  onFailure,
}: AddHabitProp) => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>(
    (state) => state.auth.token
  );
  const handleClose = () => closePopup();

  const customRef = useRef<FormHandle>(null);
  const [category, setCategory] = useState<'important' | 'urgent' | 'urgent_important'>('important');

  const convertToISO = (dateTimeString: string) => {
    if (!dateTimeString) return "";
    const [date, time] = dateTimeString.split('T');
    return `${date}T${time}:00.000Z`;
  };

  const addMinutesToDateTime = (
    dateTime: string,
    minutesToAdd: number
  ): string => {
    return moment(dateTime)
      .add(minutesToAdd, "minutes")
      .format("YYYY-MM-DDTHH:mm");
  };

  async function handleSave(data: unknown) {
    console.log(data);
    const extractedData = data as {
      title: string;
      description: string;
      startTime: string;
      weeklyGoalId: string;
      endTime: string;
      plannedPeriodInMinutes: number;
      isDone: boolean;
      location: string;
      productionCare: string;
      category: string;
    };
    extractedData.weeklyGoalId = weeklyGoalId;
    extractedData.isDone = false;
    extractedData.plannedPeriodInMinutes = parseInt(
      extractedData.plannedPeriodInMinutes.toString(),
      10
    );
    extractedData.endTime = addMinutesToDateTime(
      extractedData.startTime,
      extractedData.plannedPeriodInMinutes
    );
    extractedData.startTime = convertToISO(extractedData.startTime);
    extractedData.endTime = convertToISO(extractedData.endTime);
    const productionCareArray = extractedData.productionCare
      ? extractedData.productionCare.split(',').map(item => item.trim()).filter(item => item)
      : [];
    extractedData.productionCare = productionCareArray as any;
    extractedData.category = category;
    console.log(extractedData);

    try {
      const response = await axios.post(
        "http://localhost:3000/habits",
        extractedData,
        {
          headers: {
            Authorization: `${token}`, // Assuming token is defined
          },
        }
      );

      if (response.status === 201 || response.status === 200) {
        customRef.current?.clear(); // Clear the form

        onSuccess(true, "Habit Created Successfully!");
        getList(weeklyGoalId);
        closePopup();
      }
    } catch (error) {
      console.error("Error creating Habit:", error);

      let errorMessage = "Habit Creation Failed";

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

      onFailure(true, errorMessage);
    }
  }

  return (
    <Modal
      open={isAddHabitOpen}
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
          Add Habit
        </Typography>
        <Form onSave={handleSave} ref={customRef}>
          <Input type="text" label="Title" id="title" />
          <Input type="text" label="Description" id="description" />
          <Input
            type="number"
            label="PeriodInMinutes"
            id="plannedPeriodInMinutes"
          />
          <Input type="text" label="location" id="location" />
          <Input type="datetime-local" label="StartTime" id="startTime" />
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Category</InputLabel>
            <Select
              name="category"
              value={category}
              onChange={(e: SelectChangeEvent) => setCategory(e.target.value as any)}
              label="Category"
            >
              <MenuItem value="important">🔵 Important</MenuItem>
              <MenuItem value="urgent">🟠 Urgent</MenuItem>
              <MenuItem value="urgent_important">🔴 Urgent & Important</MenuItem>
            </Select>
          </FormControl>
          <input type="hidden" name="category" value={category} />
          <Input
            type="text"
            label="Production Care (comma-separated)"
            id="productionCare"
          />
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

export default AddHabitModal;
