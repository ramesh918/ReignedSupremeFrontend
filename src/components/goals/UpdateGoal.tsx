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
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";

type UpdateGoalProp = {
  isUpdateGoalOpen: boolean;
  closePopup: () => void;
  getList: (id: string) => void;
  existingGoal: {
    _id: string;
    goal: string;
    description: string;
    startDate: string;
    targetDate: string;
    choiceId: string;
    status: string;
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

const UpdateGoalModal: FC<UpdateGoalProp> = ({
  isUpdateGoalOpen,
  closePopup,
  getList,
  existingGoal,
  onSuccess,
  onFailure,
}: UpdateGoalProp) => {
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
    goal: existingGoal.goal,
    description: existingGoal.description,
    startDate: formatDateTimeLocal(existingGoal.startDate),
    targetDate: formatDateTimeLocal(existingGoal.targetDate),
    status: existingGoal.status,
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { id, value } = e.target;
    setFormValues((prevValues) => ({
      ...prevValues,
      [id]: value,
    }));
  };

  const handleSelectChange = (
    e: React.ChangeEvent<{ value: unknown }>
  ) => {
    setFormValues((prevValues) => ({
      ...prevValues,
      status: e.target.value as string,
    }));
  };

  const handleClose = () => closePopup();
  const customRef = useRef<FormHandle>(null);

  async function handleSave(data: unknown) {
    const extractedData = data as {
      goal: string;
      description: string;
      startDate: string;
      targetDate: string;
      choiceId: string;
      status: string;
    };
    extractedData.choiceId = existingGoal.choiceId;
    extractedData.status = formValues.status;
    console.log(extractedData);

    const date1 = moment(extractedData.startDate);
    const date2 = moment(extractedData.targetDate);

    if (date2.isBefore(date1)) {
      onFailure(true, "Target date must be > start date");
      return;
    }

    try {
      const response = await axios.put(
        `http://localhost:3000/goals/${existingGoal._id}`,
        extractedData,
        {
          headers: {
            Authorization: `${token}`,
          },
        }
      );

      if (response.status === 201 || response.status === 200) {
        customRef.current?.clear();
        onSuccess(true, "Goal Updated Successfully!");
        getList(existingGoal.choiceId);
        closePopup();
      }
    } catch (error) {
      console.error("Error updating goal:", error);

      let errorMessage = "Goal Updation Failed";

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
      open={isUpdateGoalOpen}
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
          Update Goal
        </Typography>
        <Form onSave={handleSave} ref={customRef}>
          <Input
            type="text"
            label="Goal"
            id="goal"
            value={formValues.goal}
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
            label="Start Date"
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
            <InputLabel sx={{color:"white"}}>Status</InputLabel>
            <Select
              id="status"
              value={formValues.status}
              onChange={handleSelectChange}
              label="Status"
              sx={{color:"white"}}
            >
              <MenuItem value="ToDo">ToDo</MenuItem>
              <MenuItem value="InProgress">InProgress</MenuItem>
              <MenuItem value="Done">Done</MenuItem>
            </Select>
          </FormControl>
          <p>
            <Button className={buttonStyles.submitButton}>Submit</Button>
            <Button onClick={handleClose} className={buttonStyles.closeButton}>
              Close
            </Button>
          </p>
        </Form>
      </Box>
    </Modal>
  );
};

export default UpdateGoalModal;
