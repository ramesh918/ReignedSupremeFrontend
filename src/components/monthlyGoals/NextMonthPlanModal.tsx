import { FC, useState, useEffect } from "react";
import {
  Box,
  Typography,
  Modal,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  SelectChangeEvent,
  TextField,
  CircularProgress,
  Chip,
} from "@mui/material";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import DeleteIcon from "@mui/icons-material/Delete";
import axios from "axios";
import { useSelector } from "react-redux";
import moment from "moment";

type NextMonthPlanModalProps = {
  isOpen: boolean;
  closePopup: () => void;
  monthlyGoals: any[];
  onSuccess: (status: boolean, message: string) => void;
  onFailure: (status: boolean, message: string) => void;
  onPlanCreated: () => void;
};

interface AuthState {
  token: null | string;
}

const modalStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: { xs: "95%", sm: 580 },
  maxHeight: "90vh",
  overflowY: "auto",
  bgcolor: "#0d0a3a",
  color: "white",
  border: "1px solid rgba(255,255,255,0.12)",
  borderRadius: 3,
  boxShadow: "0 24px 80px rgba(0,0,0,0.7)",
  p: 0,
  outline: "none",
};

const NextMonthPlanModal: FC<NextMonthPlanModalProps> = ({
  isOpen,
  closePopup,
  monthlyGoals,
  onSuccess,
  onFailure,
  onPlanCreated,
}) => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>(
    (state) => state.auth.token
  );

  const [selectedMonthlyGoalId, setSelectedMonthlyGoalId] = useState("");
  const [startDate, setStartDate] = useState(
    moment().add(1, "month").format("YYYY-MM-DD")
  );
  const [habitCategory, setHabitCategory] = useState<'important' | 'urgent' | 'urgent_important'>('important');
  const [productionCareInput, setProductionCareInput] = useState("");
  const [productionCareList, setProductionCareList] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (monthlyGoals.length > 0 && !selectedMonthlyGoalId) {
      setSelectedMonthlyGoalId(monthlyGoals[0]._id);
    }
  }, [monthlyGoals, selectedMonthlyGoalId]);

  const fetchProductionCareFromPreviousMonth = async (monthlyGoalId: string) => {
    try {
      const response = await axios.get(
        `http://localhost:3000/monthlyGoals/${monthlyGoalId}/production-care`,
        { headers: { Authorization: `${token}` } }
      );

      if (response.data && response.data.productionCare) {
        setProductionCareList(response.data.productionCare);
      }
    } catch (err) {
      console.error("Error fetching production care:", err);
      setProductionCareList([]);
    }
  };

  const handleMonthlyGoalChange = (goalId: string) => {
    setSelectedMonthlyGoalId(goalId);
    fetchProductionCareFromPreviousMonth(goalId);
  };

  const handleAddProductionCare = () => {
    const trimmed = productionCareInput.trim();
    if (trimmed && !productionCareList.includes(trimmed)) {
      setProductionCareList([...productionCareList, trimmed]);
      setProductionCareInput("");
    }
  };

  const handleRemoveProductionCare = (item: string) => {
    setProductionCareList(productionCareList.filter(i => i !== item));
  };

  const handleSubmit = async () => {
    if (!selectedMonthlyGoalId) {
      return onFailure(true, "Please select a monthly goal");
    }
    if (!startDate) {
      return onFailure(true, "Please select a start date");
    }

    setLoading(true);
    try {
      // Get user's system timezone using native Intl API
      const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

      const response = await axios.post(
        "http://localhost:3000/monthlyGoals/next-month-plan",
        {
          monthlyGoalId: selectedMonthlyGoalId,
          startDate,
          habitCategory,
          productionCare: productionCareList,
          timezone: userTimezone,
        },
        { headers: { Authorization: `${token}` } }
      );

      if (response.status === 201 || response.status === 200) {
        onSuccess(true, "Next Month Plan Created Successfully!");
        onPlanCreated();
        closePopup();
      }
    } catch (error) {
      let msg = "Plan creation failed";
      if (axios.isAxiosError(error) && error.response?.data?.error) {
        msg = error.response.data.error;
      }
      onFailure(true, msg);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) closePopup();
  };

  const fieldSx = (accent = "rgba(255,255,255,0.15)") => ({
    "& .MuiOutlinedInput-notchedOutline": { borderColor: accent },
    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.3)" },
  });

  return (
    <Modal open={isOpen} onClose={handleClose}>
      <Box sx={modalStyle}>
        {/* Header */}
        <Box
          sx={{
            background: "linear-gradient(135deg, #1e1554 0%, #12094f 100%)",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
            p: 3,
            display: "flex",
            alignItems: "center",
            gap: 1.5,
          }}
        >
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              background: "linear-gradient(135deg, #f43f5e, #f97316)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <CalendarMonthIcon sx={{ fontSize: 20, color: "white" }} />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, color: "#e2e8f0", lineHeight: 1.3 }}>
              Create Next Month Plan
            </Typography>
            <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.4)", fontSize: 12 }}>
              Copy habits from current month to next month
            </Typography>
          </Box>
        </Box>

        <Box sx={{ p: 3 }}>
          {/* Monthly Goal Selector */}
          <Typography
            variant="overline"
            sx={{ color: "rgba(255,255,255,0.4)", fontSize: 10, letterSpacing: 1.5, display: "block", mb: 1.5 }}
          >
            Select Monthly Goal
          </Typography>
          <FormControl fullWidth size="small" sx={{ mb: 3 }}>
            <InputLabel sx={{ color: "rgba(255,255,255,0.5)" }}>Monthly Goal</InputLabel>
            <Select
              value={selectedMonthlyGoalId}
              onChange={(e: SelectChangeEvent) => handleMonthlyGoalChange(e.target.value)}
              label="Monthly Goal"
              sx={{
                color: "white",
                ...fieldSx(),
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#f43f5e" },
                "& .MuiSvgIcon-root": { color: "rgba(255,255,255,0.5)" },
              }}
            >
              {monthlyGoals.map((g) => (
                <MenuItem key={g._id} value={g._id}>
                  {g.title} ({moment(g.targetDate).format("MMM YYYY")})
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Start Date */}
          <Typography
            variant="overline"
            sx={{ color: "rgba(255,255,255,0.4)", fontSize: 10, letterSpacing: 1.5, display: "block", mb: 1.5 }}
          >
            Next Month Start Date
          </Typography>
          <TextField
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            fullWidth
            size="small"
            sx={{
              mb: 3,
              "& input": { color: "white" },
              ...fieldSx(),
              "&.Mui-focused": fieldSx("#f43f5e"),
            }}
          />

          {/* Habit Category */}
          <Typography
            variant="overline"
            sx={{ color: "rgba(255,255,255,0.4)", fontSize: 10, letterSpacing: 1.5, display: "block", mb: 1.5 }}
          >
            Habit Category (Optional)
          </Typography>
          <FormControl fullWidth size="small" sx={{ mb: 3 }}>
            <InputLabel sx={{ color: "rgba(255,255,255,0.5)" }}>Habit Category</InputLabel>
            <Select
              value={habitCategory}
              onChange={(e: SelectChangeEvent) => setHabitCategory(e.target.value as any)}
              label="Habit Category"
              sx={{
                color: "white",
                ...fieldSx(),
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#f43f5e" },
                "& .MuiSvgIcon-root": { color: "rgba(255,255,255,0.5)" },
              }}
            >
              <MenuItem value="important">🔵 Important</MenuItem>
              <MenuItem value="urgent">🟠 Urgent</MenuItem>
              <MenuItem value="urgent_important">🔴 Urgent & Important</MenuItem>
            </Select>
          </FormControl>

          {/* Production Care */}
          <Typography
            variant="overline"
            sx={{ color: "rgba(255,255,255,0.4)", fontSize: 10, letterSpacing: 1.5, display: "block", mb: 1.5 }}
          >
            Production Care (Pre-filled from previous month)
          </Typography>
          <Box sx={{ display: "flex", gap: 1, mb: productionCareList.length > 0 ? 2 : 0 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Add production care item"
              value={productionCareInput}
              onChange={(e) => setProductionCareInput(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddProductionCare();
                }
              }}
              sx={{
                "& .MuiOutlinedInput-root": { color: "white" },
                "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.2)" },
                "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.3)" },
              }}
            />
            <Button
              onClick={handleAddProductionCare}
              disabled={!productionCareInput.trim()}
              sx={{
                color: productionCareInput.trim() ? "#6366f1" : "rgba(255,255,255,0.3)",
                border: "1px solid currentColor",
                minWidth: "fit-content",
              }}
            >
              Add
            </Button>
          </Box>
          {productionCareList.length > 0 && (
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 3 }}>
              {productionCareList.map((item, index) => (
                <Chip
                  key={index}
                  label={item}
                  onDelete={() => handleRemoveProductionCare(item)}
                  deleteIcon={<DeleteIcon />}
                  sx={{
                    backgroundColor: "rgba(99, 102, 241, 0.2)",
                    color: "#c7d2fe",
                    "& .MuiChip-deleteIcon": { color: "#c7d2fe" },
                  }}
                />
              ))}
            </Box>
          )}

          {/* Info Message */}
          <Box
            sx={{
              backgroundColor: "rgba(244, 63, 94, 0.1)",
              border: "1px solid rgba(244, 63, 94, 0.3)",
              borderRadius: 1.5,
              p: 2,
              mb: 4,
            }}
          >
            <Typography variant="body2" sx={{ color: "#f43f5e", fontWeight: 500 }}>
              ℹ️ Habit Timing & Production Care
            </Typography>
            <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.7)", display: "block", mt: 1 }}>
              Habit start times, durations, and production care items will be automatically copied from the previous month's habits.
            </Typography>
          </Box>

          {/* Action Buttons */}
          <Box sx={{ display: "flex", gap: 1.5, justifyContent: "flex-end", mt: 4 }}>
            <Button
              onClick={handleClose}
              disabled={loading}
              sx={{
                color: "rgba(255,255,255,0.5)",
                border: "1px solid rgba(255,255,255,0.2)",
                "&:hover": { borderColor: "rgba(255,255,255,0.35)" },
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={loading || !selectedMonthlyGoalId}
              sx={{
                background: "linear-gradient(135deg, #f43f5e, #f97316)",
                color: "white",
                fontWeight: 600,
                "&:hover": { opacity: 0.9 },
                "&:disabled": { opacity: 0.5 },
              }}
            >
              {loading ? <CircularProgress size={20} sx={{ mr: 1 }} /> : null}
              Create Next Month Plan
            </Button>
          </Box>
        </Box>
      </Box>
    </Modal>
  );
};

export default NextMonthPlanModal;
