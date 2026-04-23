import { FC, useEffect, useState } from "react";
import {
  Box,
  Typography,
  Modal,
  Button,
  Divider,
  LinearProgress,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  CircularProgress,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { useSelector } from "react-redux";
import moment from "moment";

type WeekData = {
  _id: string;
  title: string;
  description: string;
  startDate: string;
  targetDate: string;
  status: string;
  habitCount: number;
  doneCount: number;
  progress: number;
};

type MonthData = {
  _id: string;
  title: string;
  description: string;
  startDate: string;
  targetDate: string;
  status: string;
  weeks: WeekData[];
  totalHabits: number;
  totalDone: number;
  progress: number;
};

type GoalData = {
  _id: string;
  goal: string;
  description: string;
};

type ViewPlanModalProps = {
  isOpen: boolean;
  closePopup: () => void;
  goalId: string;
};

interface AuthState {
  token: null | string;
}

const modalStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: { xs: "95%", sm: 620 },
  maxHeight: "88vh",
  overflowY: "auto",
  bgcolor: "#0d0a3a",
  color: "white",
  border: "1px solid rgba(255,255,255,0.10)",
  borderRadius: 3,
  boxShadow: "0 24px 80px rgba(0,0,0,0.7)",
  p: 0,
  outline: "none",
};

const MONTH_COLORS = ["#6366f1", "#8b5cf6", "#a78bfa"];

const getStatusChip = (status: string) => {
  const s = status?.toLowerCase();
  if (s === "done" || s === "completed")
    return { label: "Done", color: "#4ade80", bg: "rgba(74,222,128,0.12)" };
  if (s === "inprogress" || s === "in progress")
    return {
      label: "In Progress",
      color: "#60a5fa",
      bg: "rgba(96,165,250,0.12)",
    };
  return { label: "To Do", color: "#94a3b8", bg: "rgba(148,163,184,0.1)" };
};

const ProgressBar: FC<{ value: number; color: string }> = ({
  value,
  color,
}) => (
  <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
    <LinearProgress
      variant="determinate"
      value={value}
      sx={{
        flex: 1,
        height: 6,
        borderRadius: 3,
        backgroundColor: "rgba(255,255,255,0.07)",
        "& .MuiLinearProgress-bar": {
          background: `linear-gradient(90deg, ${color}cc, ${color})`,
          borderRadius: 3,
        },
      }}
    />
    <Typography
      variant="caption"
      sx={{ color, fontWeight: 700, minWidth: 32, textAlign: "right" }}
    >
      {value}%
    </Typography>
  </Box>
);

const ViewPlanModal: FC<ViewPlanModalProps> = ({
  isOpen,
  closePopup,
  goalId,
}) => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>(
    (state) => state.auth.token
  );

  const [loading, setLoading] = useState(false);
  const [goal, setGoal] = useState<GoalData | null>(null);
  const [months, setMonths] = useState<MonthData[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !goalId) return;
    const fetchPlan = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(
          `http://localhost:3000/plan/${goalId}`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `${token}`,
            },
          }
        );
        const data = await response.json();
        if (response.ok) {
          setGoal(data.goal);
          setMonths(data.months);
        } else {
          setError(data.error || "Failed to load plan");
        }
      } catch {
        setError("Failed to load plan");
      } finally {
        setLoading(false);
      }
    };
    fetchPlan();
  }, [isOpen, goalId]);

  const overallProgress =
    months.length > 0
      ? Math.round(
          months.reduce((sum, m) => sum + m.progress, 0) / months.length
        )
      : 0;

  return (
    <Modal open={isOpen} onClose={closePopup}>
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
              background: "linear-gradient(135deg, #4f46e5, #7c3aed)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <AccountTreeIcon sx={{ fontSize: 20, color: "white" }} />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography
              variant="h6"
              sx={{ fontWeight: 700, color: "#e2e8f0", lineHeight: 1.3 }}
            >
              3-Month Plan
            </Typography>
            {goal && (
              <Typography
                variant="caption"
                sx={{ color: "rgba(255,255,255,0.45)", fontSize: 12 }}
              >
                {goal.goal}
              </Typography>
            )}
          </Box>
          {!loading && months.length > 0 && (
            <Box sx={{ textAlign: "right" }}>
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 800,
                  color: overallProgress >= 100 ? "#4ade80" : "#a78bfa",
                  lineHeight: 1,
                }}
              >
                {overallProgress}%
              </Typography>
              <Typography
                variant="caption"
                sx={{ color: "rgba(255,255,255,0.35)", fontSize: 10 }}
              >
                Overall
              </Typography>
            </Box>
          )}
        </Box>

        <Box sx={{ p: 3 }}>
          {/* Loading */}
          {loading && (
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                py: 6,
                gap: 2,
              }}
            >
              <CircularProgress
                size={40}
                sx={{ color: "#8b5cf6" }}
              />
              <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 13 }}>
                Loading plan...
              </Typography>
            </Box>
          )}

          {/* Error */}
          {!loading && error && (
            <Box
              sx={{
                textAlign: "center",
                py: 6,
                color: "#f87171",
                fontSize: 14,
              }}
            >
              {error}
            </Box>
          )}

          {/* No plan */}
          {!loading && !error && months.length === 0 && (
            <Box
              sx={{
                textAlign: "center",
                py: 6,
                color: "rgba(255,255,255,0.3)",
                fontSize: 14,
                border: "1px dashed rgba(255,255,255,0.08)",
                borderRadius: 2,
              }}
            >
              No plan found for this goal. Use "Plan 3 Months" to get started.
            </Box>
          )}

          {/* Overall progress bar */}
          {!loading && months.length > 0 && (
            <Box
              sx={{
                mb: 3,
                p: 2,
                backgroundColor: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.07)",
                borderRadius: 2,
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  mb: 1,
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    color: "rgba(255,255,255,0.45)",
                    textTransform: "uppercase",
                    letterSpacing: 1,
                    fontSize: 10,
                  }}
                >
                  Overall Progress
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ color: "rgba(255,255,255,0.45)", fontSize: 11 }}
                >
                  {months.reduce((s, m) => s + m.totalDone, 0)} /{" "}
                  {months.reduce((s, m) => s + m.totalHabits, 0)} habits done
                </Typography>
              </Box>
              <ProgressBar value={overallProgress} color="#a78bfa" />
            </Box>
          )}

          {/* Month accordions */}
          {!loading &&
            months.map((month, i) => {
              const statusStyle = getStatusChip(month.status);
              const color = MONTH_COLORS[i % MONTH_COLORS.length];
              return (
                <Accordion
                  key={month._id}
                  defaultExpanded={i === 0}
                  sx={{
                    backgroundColor: "transparent",
                    border: `1px solid ${color}30`,
                    borderRadius: "8px !important",
                    mb: 1.5,
                    "&:before": { display: "none" },
                    background: `linear-gradient(135deg, ${color}08 0%, transparent 70%)`,
                    "&.Mui-expanded": {
                      borderColor: `${color}55`,
                    },
                  }}
                >
                  <AccordionSummary
                    expandIcon={
                      <ExpandMoreIcon
                        sx={{ color: "rgba(255,255,255,0.4)" }}
                      />
                    }
                    sx={{ px: 2, py: 0.5, minHeight: 56 }}
                  >
                    <Box sx={{ flex: 1, mr: 1 }}>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          mb: 0.5,
                        }}
                      >
                        <Chip
                          label={`Month ${i + 1}`}
                          size="small"
                          sx={{
                            backgroundColor: `${color}22`,
                            color,
                            fontWeight: 700,
                            fontSize: 10,
                            height: 20,
                            border: `1px solid ${color}40`,
                          }}
                        />
                        <Chip
                          label={statusStyle.label}
                          size="small"
                          sx={{
                            backgroundColor: statusStyle.bg,
                            color: statusStyle.color,
                            fontWeight: 600,
                            fontSize: 10,
                            height: 20,
                          }}
                        />
                      </Box>
                      <Typography
                        sx={{
                          color: "#e2e8f0",
                          fontWeight: 600,
                          fontSize: 14,
                          lineHeight: 1.3,
                        }}
                      >
                        {month.title}
                      </Typography>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 0.5,
                          mt: 0.5,
                        }}
                      >
                        <CalendarTodayIcon
                          sx={{
                            fontSize: 11,
                            color: "rgba(255,255,255,0.3)",
                          }}
                        />
                        <Typography
                          variant="caption"
                          sx={{
                            color: "rgba(255,255,255,0.3)",
                            fontSize: 11,
                          }}
                        >
                          {moment(month.startDate).format("MMM D")} –{" "}
                          {moment(month.targetDate).format("MMM D, YYYY")}
                        </Typography>
                      </Box>
                    </Box>
                    <Box sx={{ minWidth: 100 }}>
                      <ProgressBar value={month.progress} color={color} />
                      <Typography
                        variant="caption"
                        sx={{
                          color: "rgba(255,255,255,0.3)",
                          fontSize: 10,
                          display: "block",
                          textAlign: "right",
                          mt: 0.5,
                        }}
                      >
                        {month.totalDone}/{month.totalHabits} habits
                      </Typography>
                    </Box>
                  </AccordionSummary>

                  <AccordionDetails sx={{ px: 2, pt: 0, pb: 2 }}>
                    {month.description && (
                      <Typography
                        sx={{
                          color: "rgba(255,255,255,0.45)",
                          fontSize: 13,
                          mb: 1.5,
                          fontStyle: "italic",
                        }}
                      >
                        {month.description}
                      </Typography>
                    )}

                    <Divider
                      sx={{
                        borderColor: "rgba(255,255,255,0.06)",
                        mb: 1.5,
                      }}
                    />

                    {month.weeks.length === 0 ? (
                      <Typography
                        sx={{
                          color: "rgba(255,255,255,0.25)",
                          fontSize: 12,
                          textAlign: "center",
                          py: 1,
                        }}
                      >
                        No weekly goals yet
                      </Typography>
                    ) : (
                      month.weeks.map((week, wi) => {
                        const weekColor =
                          wi % 2 === 0
                            ? `${color}cc`
                            : `${color}88`;
                        return (
                          <Box
                            key={week._id}
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1.5,
                              py: 1,
                              px: 1.5,
                              borderRadius: 1.5,
                              mb: 0.5,
                              backgroundColor: "rgba(255,255,255,0.02)",
                              border: "1px solid rgba(255,255,255,0.05)",
                              "&:hover": {
                                backgroundColor: "rgba(255,255,255,0.04)",
                              },
                            }}
                          >
                            <Box
                              sx={{
                                width: 6,
                                height: 6,
                                borderRadius: "50%",
                                backgroundColor: weekColor,
                                flexShrink: 0,
                              }}
                            />
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Typography
                                sx={{
                                  color: "#cbd5e1",
                                  fontSize: 13,
                                  fontWeight: 500,
                                  whiteSpace: "nowrap",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                }}
                              >
                                {week.title}
                              </Typography>
                              <Typography
                                variant="caption"
                                sx={{
                                  color: "rgba(255,255,255,0.3)",
                                  fontSize: 11,
                                }}
                              >
                                {moment(week.startDate).format("MMM D")} –{" "}
                                {moment(week.targetDate).format("MMM D")}
                              </Typography>
                            </Box>
                            {week.habitCount > 0 ? (
                              <Box sx={{ minWidth: 90 }}>
                                <ProgressBar
                                  value={week.progress}
                                  color={weekColor}
                                />
                                <Typography
                                  variant="caption"
                                  sx={{
                                    color: "rgba(255,255,255,0.25)",
                                    fontSize: 10,
                                    display: "block",
                                    textAlign: "right",
                                  }}
                                >
                                  {week.doneCount}/{week.habitCount}
                                </Typography>
                              </Box>
                            ) : (
                              <Typography
                                variant="caption"
                                sx={{
                                  color: "rgba(255,255,255,0.2)",
                                  fontSize: 11,
                                }}
                              >
                                No habits
                              </Typography>
                            )}
                            {week.progress === 100 && (
                              <CheckCircleOutlineIcon
                                sx={{ fontSize: 16, color: "#4ade80" }}
                              />
                            )}
                          </Box>
                        );
                      })
                    )}
                  </AccordionDetails>
                </Accordion>
              );
            })}

          {!loading && (
            <>
              <Divider
                sx={{ borderColor: "rgba(255,255,255,0.07)", mt: 2, mb: 2 }}
              />
              <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                <Button
                  onClick={closePopup}
                  sx={{
                    color: "rgba(255,255,255,0.6)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    px: 3,
                    fontSize: 13,
                    "&:hover": {
                      borderColor: "rgba(255,255,255,0.25)",
                      backgroundColor: "rgba(255,255,255,0.04)",
                    },
                  }}
                >
                  Close
                </Button>
              </Box>
            </>
          )}
        </Box>
      </Box>
    </Modal>
  );
};

export default ViewPlanModal;
