import { FC, useState } from "react";
import {
  Box,
  Typography,
  Modal,
  Button,
  Divider,
  LinearProgress,
  Chip,
  Switch,
  FormControlLabel,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  SelectChangeEvent,
} from "@mui/material";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import axios from "axios";
import { useSelector } from "react-redux";
import { Goal } from "../../store/goalsSlice";
import moment from "moment";

type MonthData = {
  title: string;
  description: string;
};

type InitPlanModalProps = {
  isOpen: boolean;
  closePopup: () => void;
  listOfGoals: Goal[];
  selectedGoalId: string;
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

const MONTH_COLORS = ["#6366f1", "#8b5cf6", "#a78bfa"];
const MONTH_LABELS = ["Month 1", "Month 2", "Month 3"];

const InitPlanModal: FC<InitPlanModalProps> = ({
  isOpen,
  closePopup,
  listOfGoals,
  selectedGoalId,
  onSuccess,
  onFailure,
  onPlanCreated,
}) => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>(
    (state) => state.auth.token
  );

  const [goalId, setGoalId] = useState(selectedGoalId);
  const [startDate, setStartDate] = useState(moment().format("YYYY-MM-DD"));
  const [generateWeeks, setGenerateWeeks] = useState(true);
  const [loading, setLoading] = useState(false);
  const [months, setMonths] = useState<MonthData[]>([
    { title: "", description: "" },
    { title: "", description: "" },
    { title: "", description: "" },
  ]);

  const getMonthRange = (monthIndex: number) => {
    if (!startDate) return "";
    const start = moment(startDate).add(monthIndex * 30, "days");
    const end = start.clone().add(29, "days");
    return `${start.format("MMM D")} – ${end.format("MMM D, YYYY")}`;
  };

  const handleMonthChange = (
    index: number,
    field: "title" | "description",
    value: string
  ) => {
    setMonths((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleSubmit = async () => {
    if (!goalId) return onFailure(true, "Please select a goal");
    if (!startDate) return onFailure(true, "Please select a start date");
    if (months.some((m) => !m.title.trim()))
      return onFailure(true, "All 3 months must have a title");

    setLoading(true);
    try {
      const response = await axios.post(
        "http://localhost:3000/plan/init",
        { goalId, startDate, monthlyGoals: months, generateWeeks },
        { headers: { Authorization: `${token}` } }
      );
      if (response.status === 201) {
        onSuccess(true, "3-Month Plan Initialized Successfully!");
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
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <CalendarMonthIcon sx={{ fontSize: 20, color: "white" }} />
          </Box>
          <Box>
            <Typography
              variant="h6"
              sx={{ fontWeight: 700, color: "#e2e8f0", lineHeight: 1.3 }}
            >
              Initialize 3-Month Plan
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: "rgba(255,255,255,0.4)", fontSize: 12 }}
            >
              Break your goal into 3 focused monthly milestones
            </Typography>
          </Box>
        </Box>

        <Box sx={{ p: 3 }}>
          {/* Goal selector */}
          <Typography
            variant="overline"
            sx={{
              color: "rgba(255,255,255,0.4)",
              fontSize: 10,
              letterSpacing: 1.5,
              display: "block",
              mb: 1.5,
            }}
          >
            Select Goal
          </Typography>
          <FormControl fullWidth size="small" sx={{ mb: 3 }}>
            <InputLabel sx={{ color: "rgba(255,255,255,0.5)" }}>
              Goal
            </InputLabel>
            <Select
              value={goalId}
              onChange={(e: SelectChangeEvent) => setGoalId(e.target.value)}
              label="Goal"
              sx={{
                color: "white",
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: "rgba(255,255,255,0.15)",
                },
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: "rgba(255,255,255,0.3)",
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#6366f1",
                },
                "& .MuiSvgIcon-root": { color: "rgba(255,255,255,0.5)" },
              }}
            >
              {listOfGoals.map((g) => (
                <MenuItem key={g._id} value={g._id}>
                  {g.goal}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Start Date + Weeks toggle */}
          <Typography
            variant="overline"
            sx={{
              color: "rgba(255,255,255,0.4)",
              fontSize: 10,
              letterSpacing: 1.5,
              display: "block",
              mb: 1.5,
            }}
          >
            Plan Settings
          </Typography>
          <Box
            sx={{
              display: "flex",
              gap: 2,
              alignItems: "center",
              mb: 3,
              flexWrap: "wrap",
              backgroundColor: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 2,
              p: 2,
            }}
          >
            <TextField
              label="Start Date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              size="small"
              InputLabelProps={{
                shrink: true,
                style: { color: "rgba(255,255,255,0.5)" },
              }}
              inputProps={{ style: { color: "white" } }}
              sx={{
                flex: 1,
                minWidth: 160,
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: "rgba(255,255,255,0.15)",
                },
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: "rgba(255,255,255,0.3)",
                },
              }}
            />
            <FormControlLabel
              control={
                <Switch
                  checked={generateWeeks}
                  onChange={(e) => setGenerateWeeks(e.target.checked)}
                  size="small"
                  sx={{
                    "& .MuiSwitch-thumb": {
                      backgroundColor: generateWeeks ? "#8b5cf6" : "#475569",
                    },
                    "& .MuiSwitch-track": {
                      backgroundColor: generateWeeks
                        ? "rgba(139,92,246,0.35)"
                        : "rgba(71,85,105,0.35)",
                    },
                  }}
                />
              }
              label={
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                  <AutoAwesomeIcon
                    sx={{
                      fontSize: 13,
                      color: generateWeeks ? "#a78bfa" : "rgba(255,255,255,0.3)",
                    }}
                  />
                  <Typography
                    sx={{
                      fontSize: 12,
                      color: generateWeeks
                        ? "rgba(255,255,255,0.8)"
                        : "rgba(255,255,255,0.35)",
                    }}
                  >
                    Auto-generate weekly slots
                  </Typography>
                </Box>
              }
            />
          </Box>

          {/* Monthly Milestones */}
          <Typography
            variant="overline"
            sx={{
              color: "rgba(255,255,255,0.4)",
              fontSize: 10,
              letterSpacing: 1.5,
              display: "block",
              mb: 1.5,
            }}
          >
            Monthly Milestones
          </Typography>

          {months.map((month, i) => (
            <Box
              key={i}
              sx={{
                border: `1px solid ${MONTH_COLORS[i]}35`,
                borderRadius: 2,
                p: 2.5,
                mb: 2,
                background: `linear-gradient(135deg, ${MONTH_COLORS[i]}0a 0%, transparent 70%)`,
                position: "relative",
                transition: "border-color 0.2s",
                "&:focus-within": {
                  borderColor: `${MONTH_COLORS[i]}70`,
                },
              }}
            >
              {/* Month header */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  mb: 2,
                }}
              >
                <Chip
                  label={MONTH_LABELS[i]}
                  size="small"
                  sx={{
                    backgroundColor: `${MONTH_COLORS[i]}25`,
                    color: MONTH_COLORS[i],
                    fontWeight: 700,
                    fontSize: 10,
                    height: 22,
                    border: `1px solid ${MONTH_COLORS[i]}40`,
                  }}
                />
                {startDate && (
                  <Typography
                    variant="caption"
                    sx={{ color: "rgba(255,255,255,0.35)", fontSize: 11 }}
                  >
                    {getMonthRange(i)}
                  </Typography>
                )}
              </Box>

              <TextField
                fullWidth
                label="Title *"
                value={month.title}
                onChange={(e) => handleMonthChange(i, "title", e.target.value)}
                variant="outlined"
                size="small"
                sx={{
                  mb: 1.5,
                  "& input": { color: "white" },
                  "& label": { color: "rgba(255,255,255,0.45)" },
                  "& .MuiOutlinedInput-notchedOutline": {
                    borderColor: "rgba(255,255,255,0.12)",
                  },
                  "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor: `${MONTH_COLORS[i]}80`,
                  },
                  "& .Mui-focused .MuiOutlinedInput-notchedOutline": {
                    borderColor: MONTH_COLORS[i],
                  },
                }}
              />
              <TextField
                fullWidth
                label="Description"
                value={month.description}
                onChange={(e) =>
                  handleMonthChange(i, "description", e.target.value)
                }
                variant="outlined"
                size="small"
                multiline
                rows={2}
                sx={{
                  "& textarea": { color: "white" },
                  "& label": { color: "rgba(255,255,255,0.45)" },
                  "& .MuiOutlinedInput-notchedOutline": {
                    borderColor: "rgba(255,255,255,0.12)",
                  },
                  "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor: `${MONTH_COLORS[i]}80`,
                  },
                }}
              />
            </Box>
          ))}

          {loading && (
            <LinearProgress
              sx={{
                mb: 2,
                borderRadius: 1,
                backgroundColor: "rgba(99,102,241,0.15)",
                "& .MuiLinearProgress-bar": {
                  background: "linear-gradient(90deg, #6366f1, #8b5cf6)",
                },
              }}
            />
          )}

          <Divider sx={{ borderColor: "rgba(255,255,255,0.07)", my: 2 }} />

          <Box sx={{ display: "flex", gap: 1.5, justifyContent: "flex-end" }}>
            <Button
              onClick={handleClose}
              disabled={loading}
              sx={{
                color: "rgba(255,255,255,0.55)",
                border: "1px solid rgba(255,255,255,0.12)",
                px: 3,
                fontSize: 13,
                "&:hover": {
                  borderColor: "rgba(255,255,255,0.25)",
                  backgroundColor: "rgba(255,255,255,0.04)",
                },
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={loading}
              sx={{
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                color: "white",
                px: 3,
                fontSize: 13,
                fontWeight: 600,
                boxShadow: "0 4px 16px rgba(99,102,241,0.35)",
                "&:hover": {
                  background: "linear-gradient(135deg, #4f46e5, #7c3aed)",
                  boxShadow: "0 4px 20px rgba(99,102,241,0.5)",
                },
                "&.Mui-disabled": { opacity: 0.45, color: "white" },
              }}
            >
              {loading ? "Creating Plan..." : "Initialize Plan"}
            </Button>
          </Box>
        </Box>
      </Box>
    </Modal>
  );
};

export default InitPlanModal;
