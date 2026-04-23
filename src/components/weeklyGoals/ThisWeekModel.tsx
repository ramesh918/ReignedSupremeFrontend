import { FC, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  List,
  ListItem,
  ListItemText,
  Divider,
} from "@mui/material";
import { useSelector } from "react-redux";

interface ThisWeekModalProps {
  isOpen: boolean;
  closePopup: () => void;
}

interface AuthState {
  token: null | string;
}

const ThisWeekModal: FC<ThisWeekModalProps> = ({ isOpen, closePopup }) => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>(
    (state) => state.auth.token
  );

  const [selectedDate, setSelectedDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [goals, setGoals] = useState<any[]>([]);
  const [overallProductivity, setOverallProductivity] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    if (!selectedDate) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `http://localhost:3000/weeklyGoals/productivity?date=${selectedDate}`,
        {
          headers: {
            Authorization: `${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch productivity");
      }

      setGoals(data.goals || []);
      setOverallProductivity(data.overallProductivity ?? null);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onClose={closePopup} maxWidth="sm" fullWidth>
      <DialogTitle>This Week Productivity</DialogTitle>
      <DialogContent>
        <TextField
          fullWidth
          label="Date"
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          InputLabelProps={{ shrink: true }}
          margin="normal"
        />
        <Button
          variant="contained"
          color="primary"
          onClick={fetchData}
          disabled={loading || !selectedDate}
        >
          {loading ? "Loading..." : "Fetch"}
        </Button>

        {error && <Typography color="error" mt={2}>{error}</Typography>}

        {overallProductivity !== null && (
          <>
            <Typography variant="h6" mt={3}>
              Overall Productivity: {overallProductivity.toFixed(2)}%
            </Typography>

            <List>
              {goals.map((goal) => (
                <div key={goal._id}>
                  <ListItem>
                    <ListItemText
                      primary={goal.title}
                      secondary={`Avg Productivity: ${goal.averageProductivity?.toFixed(2)}%`}
                    />
                  </ListItem>
                  <Divider />
                </div>
              ))}
            </List>
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={closePopup}>Close</Button>
      </DialogActions>
    </Dialog>
  );
};

export default ThisWeekModal;
