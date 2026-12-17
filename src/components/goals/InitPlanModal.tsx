import { FC, useState, useEffect, useRef, useMemo } from "react";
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
  IconButton,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import TodayIcon from "@mui/icons-material/Today";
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

const MONTH_COLORS_PALETTE = [
  "#6366f1", "#8b5cf6", "#a78bfa", "#ec4899", "#f43f5e",
  "#f97316", "#eab308", "#22c55e", "#14b8a6", "#06b6d4",
  "#3b82f6", "#818cf8",
];

const getMonthColor = (i: number) => MONTH_COLORS_PALETTE[i % MONTH_COLORS_PALETTE.length];

const DEFAULT_DURATION = 60;
const buildDescTemplate = (minutes: number) =>
  `Daily spent ${minutes} minutes, Consistency is the Key`;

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
  const [numMonths, setNumMonths] = useState(3);
  const [generateWeeks, setGenerateWeeks] = useState(true);
  const [generateDailyHabits, setGenerateDailyHabits] = useState(true);
  const [habitStartTime, setHabitStartTime] = useState("09:00");
  const [habitDurationMinutes, setHabitDurationMinutes] = useState(DEFAULT_DURATION);
  const [habitCategory, setHabitCategory] = useState<'important' | 'urgent' | 'urgent_important'>('important');
  const [loading, setLoading] = useState(false);
  const [productionCareInput, setProductionCareInput] = useState("");
  const [productionCareList, setProductionCareList] = useState<string[]>([]);
  const [months, setMonths] = useState<MonthData[]>(
    Array(3).fill(null).map(() => ({
      title: "",
      description: buildDescTemplate(DEFAULT_DURATION),
    }))
  );

  const prevDurationRef = useRef(DEFAULT_DURATION);

  const computedEndTime = useMemo(() => {
    const [h, m] = habitStartTime.split(":").map(Number);
    const totalMin = h * 60 + m + Math.max(1, habitDurationMinutes);
    const endH = Math.floor(totalMin / 60) % 24;
    const endM = totalMin % 60;
    return `${String(endH).padStart(2, "0")}:${String(endM).padStart(2, "0")}`;
  }, [habitStartTime, habitDurationMinutes]);

  // Auto-fill titles when goal selection changes
  useEffect(() => {
    const selected = listOfGoals.find((g) => g._id === goalId);
    if (!selected) return;
    setMonths((prev) =>
      prev.map((m, i) => ({ ...m, title: `${selected.goal} - Month ${i + 1}` }))
    );
  }, [goalId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Resize months array when numMonths changes; auto-fill new entries
  useEffect(() => {
    const selected = listOfGoals.find((g) => g._id === goalId);
    const goalName = selected?.goal ?? "";
    const descTemplate = generateDailyHabits
      ? buildDescTemplate(habitDurationMinutes)
      : "";
    setMonths((prev) => {
      const updated = [...prev];
      while (updated.length < numMonths) {
        const idx = updated.length;
        updated.push({
          title: goalName ? `${goalName} - Month ${idx + 1}` : "",
          description: descTemplate,
        });
      }
      return updated.slice(0, numMonths);
    });
  }, [numMonths]); // eslint-disable-line react-hooks/exhaustive-deps

  // Update template descriptions when duration changes (only if not manually edited)
  useEffect(() => {
    if (!generateDailyHabits) {
      prevDurationRef.current = habitDurationMinutes;
      return;
    }
    const oldTemplate = buildDescTemplate(prevDurationRef.current);
    const newTemplate = buildDescTemplate(habitDurationMinutes);
    setMonths((prev) =>
      prev.map((m) => ({
        ...m,
        description: m.description === oldTemplate ? newTemplate : m.description,
      }))
    );
    prevDurationRef.current = habitDurationMinutes;
  }, [habitDurationMinutes]); // eslint-disable-line react-hooks/exhaustive-deps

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

  const handleGenerateWeeksChange = (checked: boolean) => {
    setGenerateWeeks(checked);
    if (!checked) setGenerateDailyHabits(false);
  };

  const handleGenerateDailyHabitsChange = (checked: boolean) => {
    setGenerateDailyHabits(checked);
    if (checked) {
      setGenerateWeeks(true);
      const template = buildDescTemplate(habitDurationMinutes);
      setMonths((prev) => prev.map((m) => ({ ...m, description: template })));
    }
  };

  const handleDurationChange = (value: string) => {
    const parsed = parseInt(value, 10);
    setHabitDurationMinutes(isNaN(parsed) ? 0 : Math.max(0, parsed));
  };

  const handleAddProductionCare = () => {
    const trimmed = productionCareInput.trim();
    if (trimmed && !productionCareList.includes(trimmed)) {
      setProductionCareList([...productionCareList, trimmed]);
      setProductionCareInput("");
    }
  };

  const handleRemoveProductionCare = (index: number) => {
    setProductionCareList((prev) => prev.filter((_, i) => i !== index));
  };

  const handleProductionCareKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddProductionCare();
    }
  };

  const handleSubmit = async () => {
    if (!goalId) return onFailure(true, "Please select a goal");
    if (!startDate) return onFailure(true, "Please select a start date");
    if (months.some((m) => !m.title.trim()))
      return onFailure(true, `All ${numMonths} months must have a title`);
    if (generateDailyHabits && habitDurationMinutes <= 0)
      return onFailure(true, "Habit duration must be greater than 0 minutes");

    setLoading(true);
    try {
      // Get user's system timezone using native Intl API
      const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

      const response = await axios.post(
        "http://localhost:3000/plan/init",
        {
          goalId,
          startDate,
          monthlyGoals: months,
          generateWeeks,
          generateDailyHabits,
          habitStartTime,
          habitEndTime: computedEndTime,
          habitCategory,
          productionCare: productionCareList,
          timezone: userTimezone,
        },
        { headers: { Authorization: `${token}` } }
      );
      if (response.status === 201) {
        onSuccess(true, `${numMonths}-Month Plan Initialized Successfully!`);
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

  const greenFieldSx = {
    "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(34,197,94,0.3)" },
    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(34,197,94,0.6)" },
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
            <Typography variant="h6" sx={{ fontWeight: 700, color: "#e2e8f0", lineHeight: 1.3 }}>
              Initialize {numMonths}-Month Plan
            </Typography>
            <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.4)", fontSize: 12 }}>
              Break your goal into {numMonths} focused monthly milestones
            </Typography>
          </Box>
        </Box>

        <Box sx={{ p: 3 }}>
          {/* Goal selector */}
          <Typography
            variant="overline"
            sx={{ color: "rgba(255,255,255,0.4)", fontSize: 10, letterSpacing: 1.5, display: "block", mb: 1.5 }}
          >
            Select Goal
          </Typography>
          <FormControl fullWidth size="small" sx={{ mb: 3 }}>
            <InputLabel sx={{ color: "rgba(255,255,255,0.5)" }}>Goal</InputLabel>
            <Select
              value={goalId}
              onChange={(e: SelectChangeEvent) => setGoalId(e.target.value)}
              label="Goal"
              sx={{
                color: "white",
                ...fieldSx(),
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#6366f1" },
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

          {/* Production Care Section */}
          <Typography
            variant="overline"
            sx={{ color: "rgba(255,255,255,0.4)", fontSize: 10, letterSpacing: 1.5, display: "block", mb: 1.5 }}
          >
            Production Care
          </Typography>
          <Box
            sx={{
              backgroundColor: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 2,
              p: 2,
              mb: 3,
            }}
          >
            {/* Input with Add Button */}
            <Box sx={{ display: "flex", gap: 1, mb: productionCareList.length > 0 ? 2 : 0 }}>
              <TextField
                fullWidth
                placeholder="Enter production care item..."
                value={productionCareInput}
                onChange={(e) => setProductionCareInput(e.target.value)}
                onKeyPress={handleProductionCareKeyPress}
                size="small"
                sx={{
                  "& input": { color: "white" },
                  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.12)" },
                  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.3)" },
                  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#6366f1" },
                }}
              />
              <IconButton
                onClick={handleAddProductionCare}
                disabled={!productionCareInput.trim()}
                sx={{
                  color: productionCareInput.trim() ? "#6366f1" : "rgba(255,255,255,0.3)",
                  border: "1px solid rgba(99,102,241,0.3)",
                  borderRadius: 1,
                  "&:hover": { backgroundColor: "rgba(99,102,241,0.1)" },
                }}
              >
                <AddIcon />
              </IconButton>
            </Box>

            {/* Added Items as Chips */}
            {productionCareList.length > 0 && (
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                {productionCareList.map((item, index) => (
                  <Chip
                    key={index}
                    label={item}
                    onDelete={() => handleRemoveProductionCare(index)}
                    sx={{
                      backgroundColor: "rgba(99,102,241,0.2)",
                      color: "#a5b4fc",
                      border: "1px solid rgba(99,102,241,0.4)",
                      "& .MuiChip-deleteIcon": { color: "#a5b4fc" },
                    }}
                  />
                ))}
              </Box>
            )}
          </Box>

          {/* Plan Settings */}
          <Typography
            variant="overline"
            sx={{ color: "rgba(255,255,255,0.4)", fontSize: 10, letterSpacing: 1.5, display: "block", mb: 1.5 }}
          >
            Plan Settings
          </Typography>
          <Box
            sx={{
              backgroundColor: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 2,
              p: 2,
              mb: 3,
            }}
          >
            {/* Row 1: Start Date + Number of Months */}
            <Box sx={{ display: "flex", gap: 2, mb: 2, flexWrap: "wrap" }}>
              <TextField
                label="Start Date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                size="small"
                InputLabelProps={{ shrink: true, style: { color: "rgba(255,255,255,0.5)" } }}
                inputProps={{ style: { color: "white" } }}
                sx={{ flex: 1, minWidth: 160, ...fieldSx() }}
              />
              <FormControl size="small" sx={{ flex: 1, minWidth: 140 }}>
                <InputLabel sx={{ color: "rgba(255,255,255,0.5)" }}>Number of Months</InputLabel>
                <Select
                  value={numMonths}
                  onChange={(e) => setNumMonths(Number(e.target.value))}
                  label="Number of Months"
                  sx={{
                    color: "white",
                    ...fieldSx(),
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#6366f1" },
                    "& .MuiSvgIcon-root": { color: "rgba(255,255,255,0.5)" },
                  }}
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
                    <MenuItem key={n} value={n}>
                      {n} {n === 1 ? "Month" : "Months"}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            {/* Row 2: Toggles */}
            <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={generateWeeks}
                    onChange={(e) => handleGenerateWeeksChange(e.target.checked)}
                    size="small"
                    sx={{
                      "& .MuiSwitch-thumb": { backgroundColor: generateWeeks ? "#8b5cf6" : "#475569" },
                      "& .MuiSwitch-track": { backgroundColor: generateWeeks ? "rgba(139,92,246,0.35)" : "rgba(71,85,105,0.35)" },
                    }}
                  />
                }
                label={
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <AutoAwesomeIcon sx={{ fontSize: 13, color: generateWeeks ? "#a78bfa" : "rgba(255,255,255,0.3)" }} />
                    <Typography sx={{ fontSize: 12, color: generateWeeks ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.35)" }}>
                      Auto-generate weekly slots
                    </Typography>
                  </Box>
                }
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={generateDailyHabits}
                    onChange={(e) => handleGenerateDailyHabitsChange(e.target.checked)}
                    size="small"
                    sx={{
                      "& .MuiSwitch-thumb": { backgroundColor: generateDailyHabits ? "#22c55e" : "#475569" },
                      "& .MuiSwitch-track": { backgroundColor: generateDailyHabits ? "rgba(34,197,94,0.35)" : "rgba(71,85,105,0.35)" },
                    }}
                  />
                }
                label={
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <TodayIcon sx={{ fontSize: 13, color: generateDailyHabits ? "#22c55e" : "rgba(255,255,255,0.3)" }} />
                    <Typography sx={{ fontSize: 12, color: generateDailyHabits ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.35)" }}>
                      Auto-generate daily habits
                    </Typography>
                  </Box>
                }
              />
            </Box>

            {/* Row 3: Habit time — only when daily habits is on */}
            {generateDailyHabits && (
              <>
                <Box sx={{ display: "flex", gap: 2, mt: 2, flexWrap: "wrap", alignItems: "center" }}>
                  <Typography sx={{ fontSize: 11, color: "rgba(255,255,255,0.45)", whiteSpace: "nowrap" }}>
                    Habit time:
                  </Typography>
                  <TextField
                    label="Start Time"
                    type="time"
                    value={habitStartTime}
                    onChange={(e) => setHabitStartTime(e.target.value)}
                    size="small"
                    InputLabelProps={{ shrink: true, style: { color: "rgba(255,255,255,0.5)" } }}
                    inputProps={{ style: { color: "white" }, step: 300 }}
                    sx={{ flex: 1, minWidth: 120, ...greenFieldSx }}
                  />
                  <TextField
                    label="Duration (mins)"
                    type="number"
                    value={habitDurationMinutes || ""}
                    onChange={(e) => handleDurationChange(e.target.value)}
                    size="small"
                    InputLabelProps={{ style: { color: "rgba(255,255,255,0.5)" } }}
                    inputProps={{ min: 1, max: 480, style: { color: "white" } }}
                    sx={{ flex: 1, minWidth: 110, ...greenFieldSx }}
                  />
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <Typography sx={{ fontSize: 11, color: "rgba(255,255,255,0.35)" }}>ends at</Typography>
                    <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#22c55e" }}>
                      {computedEndTime}
                    </Typography>
                  </Box>
                </Box>

                {/* Row 4: Habit Category */}
                <Box sx={{ mt: 2 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel sx={{ color: "rgba(255,255,255,0.5)" }}>Habit Category</InputLabel>
                    <Select
                      value={habitCategory}
                      onChange={(e: SelectChangeEvent) => setHabitCategory(e.target.value as any)}
                      label="Habit Category"
                      sx={{
                        color: "white",
                        ...greenFieldSx,
                        "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#22c55e" },
                        "& .MuiSvgIcon-root": { color: "rgba(255,255,255,0.5)" },
                      }}
                    >
                      <MenuItem value="important">🔵 Important</MenuItem>
                      <MenuItem value="urgent">🟠 Urgent</MenuItem>
                      <MenuItem value="urgent_important">🔴 Urgent & Important</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
              </>
            )}
          </Box>

          {/* Monthly Milestones */}
          <Typography
            variant="overline"
            sx={{ color: "rgba(255,255,255,0.4)", fontSize: 10, letterSpacing: 1.5, display: "block", mb: 1.5 }}
          >
            Monthly Milestones
          </Typography>

          {months.map((month, i) => {
            const color = getMonthColor(i);
            return (
              <Box
                key={i}
                sx={{
                  border: `1px solid ${color}35`,
                  borderRadius: 2,
                  p: 2.5,
                  mb: 2,
                  background: `linear-gradient(135deg, ${color}0a 0%, transparent 70%)`,
                  transition: "border-color 0.2s",
                  "&:focus-within": { borderColor: `${color}70` },
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                  <Chip
                    label={`Month ${i + 1}`}
                    size="small"
                    sx={{
                      backgroundColor: `${color}25`,
                      color: color,
                      fontWeight: 700,
                      fontSize: 10,
                      height: 22,
                      border: `1px solid ${color}40`,
                    }}
                  />
                  {startDate && (
                    <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.35)", fontSize: 11 }}>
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
                    "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.12)" },
                    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: `${color}80` },
                    "& .Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: color },
                  }}
                />
                <TextField
                  fullWidth
                  label="Description"
                  value={month.description}
                  onChange={(e) => handleMonthChange(i, "description", e.target.value)}
                  variant="outlined"
                  size="small"
                  multiline
                  rows={2}
                  sx={{
                    "& textarea": { color: "white" },
                    "& label": { color: "rgba(255,255,255,0.45)" },
                    "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.12)" },
                    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: `${color}80` },
                  }}
                />
              </Box>
            );
          })}

          {loading && (
            <LinearProgress
              sx={{
                mb: 2,
                borderRadius: 1,
                backgroundColor: "rgba(99,102,241,0.15)",
                "& .MuiLinearProgress-bar": { background: "linear-gradient(90deg, #6366f1, #8b5cf6)" },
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
                "&:hover": { borderColor: "rgba(255,255,255,0.25)", backgroundColor: "rgba(255,255,255,0.04)" },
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
                "&:hover": { background: "linear-gradient(135deg, #4f46e5, #7c3aed)", boxShadow: "0 4px 20px rgba(99,102,241,0.5)" },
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
