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
} from "@mui/material";
import { MonthlyGoal } from "../../store/monthlyGoalsSlice";
import { useSelector } from "react-redux";


interface AuthState {
    token: null | string;
  }

type AddMonthlyGoalProp = {
    isOpen: boolean;
  closePopup: () => void;
  monthlyGoals: MonthlyGoal[];
  onSuccess: (status:boolean, message: string) => void;
  onFailure: (status:boolean, message: string) => void;

};
const AddRecurringHabitModal:FC<AddMonthlyGoalProp> = ({
  isOpen,
  closePopup,
  monthlyGoals,
  onSuccess,
  onFailure,
}) => {
  const [formData, setFormData] = useState({
    monthlyGoalId: "",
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

  const handleChange = (e:any) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    try {
      const dataToSubmit = {
        ...formData,
        productivity: 0,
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
          <InputLabel>Monthly Goal</InputLabel>
          <Select
            name="monthlyGoalId"
            value={formData.monthlyGoalId}
            onChange={handleChange}
          >
            {monthlyGoals.map((goal) => (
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
          onChange={handleChange}
          fullWidth
          margin="normal"
          InputLabelProps={{ shrink: true }}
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