import { FC, useState } from "react";
import {
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
} from "@mui/material";
import { WeeklyGoal } from "../../store/weeklyGoalsSlice";
import { useSelector } from "react-redux";
import moment from "moment";

interface AuthState {
  token: null | string;
}

type AddWeeklyGoalProp = {
  isOpen: boolean;
  closePopup: () => void;
  weeklyGoals: WeeklyGoal[];
  onSuccess: (status: boolean, message: string) => void;
  onFailure: (status: boolean, message: string) => void;

};
const AddRecurringHabitModal: FC<AddWeeklyGoalProp> = ({
  isOpen,
  closePopup,
  weeklyGoals,
  onSuccess,
  onFailure,
}) => {
  const [formData, setFormData] = useState({
    weeklyGoalId: "",
    title: "",
    description: "",
    plannedPeriodInMinutes: 30,
    startTime: "",
    endTime: "",
    startDate: "",
    endDate: "",
    location: "",
    recurrenceType: "daily",
    productionCare: "",
  });

  const token = useSelector<{ auth: AuthState }, AuthState["token"]>(
    (state) => state.auth.token
  );

  const handleChange = (e: any) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      let updatedForm = { ...prev, [name]: value };

      if (name === "weeklyGoalId") {
        const selectedGoal = weeklyGoals.find((goal) => goal._id === value);
        if (selectedGoal) {
          updatedForm.title = selectedGoal.title;
        }
      }

        if (name === "startTime" || name === "plannedPeriodInMinutes") {
      const startTime =
        name === "startTime" ? value : prev.startTime;
      const duration =
        name === "plannedPeriodInMinutes"
          ? Number(value)
          : Number(prev.plannedPeriodInMinutes);

      if (startTime && duration) {
        const endTime = moment(startTime)
          .add(duration, "minutes")
          .format("YYYY-MM-DDTHH:mm");
        updatedForm.endTime = endTime;
      } else {
        updatedForm.endTime = "";
      }
    }

      return updatedForm;
    });
  };

  const handleSubmit = async () => {
    try {
      const dataToSubmit = {
        ...formData,
        productionCare: formData.productionCare
          ? formData.productionCare.split(',').map(item => item.trim()).filter(item => item)
          : [],
      };
      const response = await fetch("http://localhost:3000/habitsRecurring", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `${token}`,
        },
        body: JSON.stringify(dataToSubmit),
      });

      if (response.ok) {
        onSuccess(true, "Recurring habits created successfully!");
        closePopup();
      } else {
        const errorData = await response.json();
        onFailure(true, errorData.error || "Failed to create recurring habits");
      }
    } catch (error) {
      onFailure(true, "An error occurred while creating recurring habits");
    }
  };

  return (
    <Dialog open={isOpen} onClose={closePopup}>
      <DialogTitle>Create Recurring Habits</DialogTitle>
      <DialogContent>
        <FormControl fullWidth margin="normal">
          <InputLabel>Weekly Goal</InputLabel>
          <Select
            name="weeklyGoalId"
            value={formData.weeklyGoalId}
            onChange={handleChange}
          >
            {weeklyGoals.map((goal) => (
              <MenuItem value={goal._id}>{goal.title}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <TextField
          label="Title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          fullWidth
          margin="normal"
        />
        <TextField
          label="Description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          fullWidth
          margin="normal"
        />
        <TextField
          label="Planned Period (Minutes)"
          name="plannedPeriodInMinutes"
          type="number"
          value={formData.plannedPeriodInMinutes}
          onChange={handleChange}
          fullWidth
          margin="normal"
        />
        <TextField
          label="Start Time"
          name="startTime"
          type="datetime-local"
          value={formData.startTime}
          onChange={handleChange}
          fullWidth
          margin="normal"
          InputLabelProps={{ shrink: true }}
        />
        <TextField
          label="End Time"
          name="endTime"
          type="datetime-local"
          value={formData.endTime}
          fullWidth
          margin="normal"
          InputLabelProps={{ shrink: true }}
          disabled
        />
        <TextField
          label="Start Date"
          name="startDate"
          type="date"
          value={formData.startDate}
          onChange={handleChange}
          fullWidth
          margin="normal"
          InputLabelProps={{ shrink: true }}
        />
        <TextField
          label="End Date"
          name="endDate"
          type="date"
          value={formData.endDate}
          onChange={handleChange}
          fullWidth
          margin="normal"
          InputLabelProps={{ shrink: true }}
        />
        <Typography variant="caption" color="text.secondary">
          Max range: 90 days. All habits in this batch are grouped as one series (bulk delete supported).
        </Typography>
        <TextField
          label="Location"
          name="location"
          value={formData.location}
          onChange={handleChange}
          fullWidth
          margin="normal"
        />
        <TextField
          label="Production Care (comma-separated)"
          name="productionCare"
          value={formData.productionCare}
          onChange={handleChange}
          fullWidth
          margin="normal"
        />
        <FormControl fullWidth margin="normal">
          <InputLabel>Recurrence Type</InputLabel>
          <Select
            name="recurrenceType"
            value={formData.recurrenceType}
            onChange={handleChange}
          >
            <MenuItem value="daily">Daily</MenuItem>
            <MenuItem value="alternate">Alternate Days</MenuItem>
            <MenuItem value="mondayToFriday">Monday to Friday</MenuItem>
            <MenuItem value="sundays">Sundays</MenuItem>
          </Select>
        </FormControl>
      </DialogContent>
      <DialogActions>
        <Button onClick={closePopup}>Cancel</Button>
        <Button onClick={handleSubmit} color="primary">
          Create
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddRecurringHabitModal;