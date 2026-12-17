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
import moment from "moment";
import Select, { SelectChangeEvent } from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";

type UpdateMonthlyProp = {
  isUpdateMonthlyGoalOpen: boolean;
  closePopup: () => void;
  getList: (id: string) => void;
  existingMonthlyGoal: {
    _id: string;
    title: string;
    description: string;
    startDate: string;
    status: string;
    targetDate: string;
    goalId: string;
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

const UpdateMonthlyGoalModal: FC<UpdateMonthlyProp> = ({
  isUpdateMonthlyGoalOpen,
  closePopup,
  getList,
  existingMonthlyGoal,
  onSuccess,
  onFailure,
}: UpdateMonthlyProp) => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>(
    (state) => state.auth.token
  );

  const formatDateTimeLocal = (date: string) => {
    if (!date) return "";
    const d = new Date(date);
    const pad = (num: number) => String(num).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(
      d.getDate()
    )}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };
  const [formValues, setFormValues] = useState({
    title: existingMonthlyGoal.title,
    description: existingMonthlyGoal.description,
    startDate: formatDateTimeLocal(existingMonthlyGoal.startDate),
    targetDate: formatDateTimeLocal(existingMonthlyGoal.targetDate),
    status: existingMonthlyGoal.status,
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormValues((prevValues) => ({
      ...prevValues,
      [id]: value,
    }));
  };

  const handleSelectChange = (e: SelectChangeEvent<string>) => {
    setFormValues((prevValues) => ({
      ...prevValues,
      status: e.target.value,
    }));
  };

  const handleClose = () => closePopup();
  const customRef = useRef<FormHandle>(null);
  async function handleSave(data: unknown) {
    const extractedData = data as {
      title: string;
      description: string;
      startDate: string;
      targetDate: string;
      goalId: string;
      status: string;
    };
    console.log(extractedData);
    extractedData.goalId = existingMonthlyGoal.goalId;
    extractedData.status = formValues.status;

    const startDate = moment(extractedData.startDate);

    // Add 30 days to the startDate to get the targetDate
    const targetDate = startDate.clone().add(30, "days");

    // Format the dates to display them (optional)

    const formattedTargetDate = targetDate.format("YYYY-MM-DDTHH:mm");
    extractedData.goalId = existingMonthlyGoal.goalId;
    extractedData.targetDate = formattedTargetDate;
    console.log(extractedData);

    try {
      const response = await axios.put(
        `http://localhost:3000/monthlyGoals/${existingMonthlyGoal._id}`,
        extractedData,
        {
          headers: {
            Authorization: `${token}`, // Assuming token is defined
          },
        }
      );

      if (response.status === 201 || response.status === 200) {
        customRef.current?.clear(); // Clear the form

        onSuccess(true, "MonthlyGoal Updated Successfully!");
        getList(existingMonthlyGoal.goalId);
        closePopup();
      }
    } catch (error) {
      console.error("Error updatinging MonthlyGoal:", error);

      let errorMessage = "MonthlyGoal Updation Failed";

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
      open={isUpdateMonthlyGoalOpen}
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
          Update MonthlyGoal
        </Typography>
        <Form onSave={handleSave} ref={customRef}>
          <Input
            type="text"
            label="MonthlyGoal"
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
            type="datetime-local"
            label="StartDate"
            id="startDate"
            value={formValues.startDate}
            onChange={handleInputChange}
          />
          <Input
            type="datetime-local"
            label="Target Date"
            id="targetDate"
            value={formValues.targetDate}
            onChange={handleInputChange}
          />
          <FormControl fullWidth margin="normal">
            <InputLabel sx={{ color: "white" }}>Status</InputLabel>
            <Select
              id="status"
              value={formValues.status}
              onChange={handleSelectChange}
              label="Status"
              sx={{ color: "white" }}
            >
              <MenuItem value="ToDo">ToDo</MenuItem>
              <MenuItem value="InProgress">InProgress</MenuItem>
              <MenuItem value="Done">Done</MenuItem>
            </Select>
          </FormControl>

          <p>
            <Button className={buttonStyles.submitButton}>Submit</Button>
            <Button onClick={handleClose} className={buttonStyles.closeButton}>
              {" "}
              Close
            </Button>
          </p>
        </Form>
      </Box>
    </Modal>
  );
};

export default UpdateMonthlyGoalModal;
