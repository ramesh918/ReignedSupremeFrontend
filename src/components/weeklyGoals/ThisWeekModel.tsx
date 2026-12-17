import { FC, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
  Chip,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
} from "@mui/material";
import { useSelector } from "react-redux";

interface ThisWeekModalProps {
  isOpen: boolean;
  closePopup: () => void;
}

interface AuthState {
  token: null | string;
}

interface DayProductivity {
  date: string;
  day: string;
  productivity: number;
  habitsCount: number;
  doneCount: number;
}

interface WeekData {
  weekRange: { start: string; end: string };
  dailyProductivity: DayProductivity[];
  productiveDays: number;
  overallProductivity: number;
}

const ThisWeekModal: FC<ThisWeekModalProps> = ({ isOpen, closePopup }) => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>(
    (state) => state.auth.token
  );

  const [selectedDate, setSelectedDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [weekData, setWeekData] = useState<WeekData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    if (!selectedDate) return;
    setLoading(true);
    setError(null);
    setWeekData(null);
    try {
      const response = await fetch(
        `http://localhost:3000/weeklyGoals/productivity?date=${selectedDate}`,
        { headers: { Authorization: `${token}` } }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to fetch productivity");
      setWeekData(data);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const getRowStyle = (day: DayProductivity) => {
    if (day.doneCount > 0) return { backgroundColor: "rgba(74,222,128,0.06)" };
    if (day.habitsCount > 0) return { backgroundColor: "rgba(251,191,36,0.05)" };
    return {};
  };

  return (
    <Dialog open={isOpen} onClose={closePopup} maxWidth="sm" fullWidth
      PaperProps={{ sx: { backgroundColor: "#0d0835", color: "white", borderRadius: 3 } }}>
      <DialogTitle sx={{ color: "#4ade80", fontWeight: 700, borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        This Week Productivity
      </DialogTitle>

      <DialogContent sx={{ pt: 2 }}>
        <Box sx={{ display: "flex", gap: 1, alignItems: "center", mt: 1 }}>
          <TextField
            label="Pick any date in the week"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            InputLabelProps={{ shrink: true, style: { color: "rgba(255,255,255,0.5)" } }}
            inputProps={{ style: { color: "white" } }}
            sx={{
              flex: 1,
              "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.2)" },
            }}
            size="small"
          />
          <Button
            variant="outlined"
            onClick={fetchData}
            disabled={loading || !selectedDate}
            sx={{ color: "#4ade80", borderColor: "rgba(74,222,128,0.4)", whiteSpace: "nowrap",
              "&:hover": { borderColor: "#4ade80", backgroundColor: "rgba(74,222,128,0.08)" } }}
          >
            {loading ? "Loading…" : "Fetch"}
          </Button>
        </Box>

        {error && (
          <Typography sx={{ color: "#f87171", mt: 2, fontSize: 13 }}>{error}</Typography>
        )}

        {weekData && (
          <Box sx={{ mt: 3 }}>
            {/* Week range */}
            <Typography sx={{ color: "rgba(255,255,255,0.45)", fontSize: 12, mb: 2 }}>
              Week: {weekData.weekRange.start} → {weekData.weekRange.end}
            </Typography>

            {/* Summary chips */}
            <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", mb: 3 }}>
              <Box sx={{ backgroundColor: "#12094f", borderRadius: 2, p: 2, minWidth: 130, textAlign: "center" }}>
                <Typography sx={{ color: "#4ade80", fontWeight: 700, fontSize: 28 }}>
                  {weekData.productiveDays}
                  <Typography component="span" sx={{ color: "rgba(255,255,255,0.35)", fontSize: 16 }}>/7</Typography>
                </Typography>
                <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: 12, mt: 0.5 }}>
                  Productive Days
                </Typography>
              </Box>
              <Box sx={{ backgroundColor: "#12094f", borderRadius: 2, p: 2, minWidth: 130, textAlign: "center" }}>
                <Typography sx={{ color: "#60a5fa", fontWeight: 700, fontSize: 28 }}>
                  {weekData.overallProductivity.toFixed(1)}
                  <Typography component="span" sx={{ color: "rgba(255,255,255,0.35)", fontSize: 16 }}>%</Typography>
                </Typography>
                <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: 12, mt: 0.5 }}>
                  Avg Productivity
                </Typography>
              </Box>
            </Box>

            {/* Per-day table */}
            <Table size="small">
              <TableHead>
                <TableRow>
                  {["Day", "Date", "Habits", "Done", "Productivity"].map((h) => (
                    <TableCell key={h} sx={{ color: "rgba(255,255,255,0.45)", fontSize: 11,
                      borderBottom: "1px solid rgba(255,255,255,0.1)", py: 0.75 }}>
                      {h}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {weekData.dailyProductivity.map((day) => (
                  <TableRow key={day.date} sx={getRowStyle(day)}>
                    <TableCell sx={{ color: "white", fontSize: 13, borderBottom: "1px solid rgba(255,255,255,0.06)", py: 1 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        {day.day}
                        {day.doneCount > 0 && (
                          <Chip label="✓" size="small"
                            sx={{ height: 16, fontSize: 10, backgroundColor: "rgba(74,222,128,0.15)", color: "#4ade80" }} />
                        )}
                      </Box>
                    </TableCell>
                    <TableCell sx={{ color: "rgba(255,255,255,0.55)", fontSize: 12, borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                      {day.date}
                    </TableCell>
                    <TableCell sx={{ color: "rgba(255,255,255,0.7)", fontSize: 13, borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                      {day.habitsCount}
                    </TableCell>
                    <TableCell sx={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                      <Typography sx={{ color: day.doneCount > 0 ? "#4ade80" : "rgba(255,255,255,0.4)", fontSize: 13 }}>
                        {day.doneCount}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                      <Typography sx={{ color: day.productivity > 0 ? "#60a5fa" : "rgba(255,255,255,0.3)", fontSize: 13 }}>
                        {day.productivity > 0 ? `${day.productivity}%` : "—"}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ borderTop: "1px solid rgba(255,255,255,0.08)", px: 3 }}>
        <Button onClick={closePopup} sx={{ color: "rgba(255,255,255,0.5)" }}>Close</Button>
      </DialogActions>
    </Dialog>
  );
};

export default ThisWeekModal;
