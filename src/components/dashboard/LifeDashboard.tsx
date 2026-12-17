import { useEffect, useState } from "react";
import { Box, Typography, Paper, LinearProgress, CircularProgress, TextField, Button, Dialog, DialogTitle, DialogContent, DialogActions } from "@mui/material";
import ReactDOM from "react-dom";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import moment from "moment";
import HabitProductivityModal from "./HabitProductivityModal";

interface AuthState { token: null | string; }

interface GoalHabitSummary {
  goalId: string;
  goalTitle: string;
  completed: number;
  total: number;
}

interface DashboardData {
  habits: { done: number; total: number };
  habitProductivity: { done: number; total: number; completionPct: number; avgProductivity: number };
  habitsByGoal: GoalHabitSummary[];
  expenses: { spent: number; budget: number; pct: number };
  patterns: { total: number; active: number };
  journal: { streak: number; lastEntry: string | null };
  goals: { active: number };
  network: { followUpsDue: number };
  learning: { thisMonth: number };
}

const Card = ({ title, onClick, children }: { title: string; onClick: () => void; children: React.ReactNode }) => (
  <Paper onClick={onClick}
    sx={{
      backgroundColor: "#12094f", p: 2.5, borderRadius: 2, cursor: "pointer", minWidth: 200, flex: "1 1 200px",
      border: "1px solid rgba(255,255,255,0.06)",
      transition: "border-color 0.2s, transform 0.15s",
      "&:hover": { borderColor: "rgba(74,222,128,0.4)", transform: "translateY(-2px)" },
    }}>
    <Typography sx={{ color: "rgba(255,255,255,0.45)", fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", mb: 1.5 }}>
      {title}
    </Typography>
    {children}
  </Paper>
);

const prodColor = (v: number) =>
  v >= 80 ? "#4ade80" : v >= 50 ? "#fbbf24" : v > 0 ? "#f87171" : "rgba(255,255,255,0.4)";

const LifeDashboard = () => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>((s) => s.auth.token);
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [openProductivity, setOpenProductivity] = useState(false);
  const [openHabitsDetail, setOpenHabitsDetail] = useState(false);
  const [startDate, setStartDate] = useState(moment().subtract(30, 'days').format('YYYY-MM-DD'));
  const [endDate, setEndDate] = useState(moment().format('YYYY-MM-DD'));

  const fetchDashboardData = async (start?: string, end?: string) => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (start) queryParams.append('startDate', start);
      if (end) queryParams.append('endDate', end);
      const url = `http://localhost:3000/dashboard/summary${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
      const res = await fetch(url, { headers: { Authorization: `${token}` } });
      if (res.ok) setData(await res.json());
    } catch { /* silent */ }
    setLoading(false);
  };

  useEffect(() => {
    fetchDashboardData(startDate, endDate);
  }, []);

  const handleApplyFilter = () => {
    fetchDashboardData(startDate, endDate);
  };

  if (loading) return <Box sx={{ display: "flex", justifyContent: "center", mt: 6 }}><CircularProgress sx={{ color: "#4ade80" }} /></Box>;
  if (!data) return null;

  const habitPct = data.habits.total > 0 ? (data.habits.done / data.habits.total) * 100 : 0;
  const hp = data.habitProductivity ?? { done: 0, total: 0, completionPct: 0, avgProductivity: 0 };

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ color: "#4ade80", fontWeight: 700 }}>Life Dashboard</Typography>
        <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 13 }}>
          {moment().format("dddd, DD MMMM YYYY")}
        </Typography>
      </Box>

      {/* Date Range Filter */}
      <Box sx={{ mb: 4, p: 2.5, backgroundColor: "#12094f", borderRadius: 2, border: "1px solid rgba(255,255,255,0.06)" }}>
        <Typography sx={{ color: "rgba(255,255,255,0.45)", fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", mb: 2 }}>
          Filter by Date Range
        </Typography>
        <Box sx={{ display: "flex", gap: 2, alignItems: "flex-end", flexWrap: "wrap" }}>
          <Box sx={{ flex: 1, minWidth: 150 }}>
            <Typography sx={{ color: "rgba(255,255,255,0.7)", fontSize: 12, mb: 0.5, fontWeight: 500 }}>Start Date</Typography>
            <TextField
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              sx={{
                width: "100%",
                "& .MuiOutlinedInput-root": { color: "white" },
                "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
              }}
              InputLabelProps={{ shrink: true }}
            />
          </Box>
          <Box sx={{ flex: 1, minWidth: 150 }}>
            <Typography sx={{ color: "rgba(255,255,255,0.7)", fontSize: 12, mb: 0.5, fontWeight: 500 }}>End Date</Typography>
            <TextField
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              sx={{
                width: "100%",
                "& .MuiOutlinedInput-root": { color: "white" },
                "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
              }}
              InputLabelProps={{ shrink: true }}
            />
          </Box>
          <Button
            onClick={handleApplyFilter}
            sx={{
              backgroundColor: "#4ade80",
              color: "black",
              fontWeight: 600,
              px: 3,
              py: 1.25,
              "&:hover": { backgroundColor: "#22c55e" },
            }}
          >
            Apply Filter
          </Button>
        </Box>
      </Box>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>

        {/* Today's Habits */}
        <Card title="Habits (Date Range)" onClick={() => setOpenHabitsDetail(true)}>
          <Typography sx={{ color: "white", fontWeight: 700, fontSize: 28 }}>
            {data.habits.done}<span style={{ color: "rgba(255,255,255,0.3)", fontSize: 18 }}>/{data.habits.total}</span>
          </Typography>
          <LinearProgress variant="determinate" value={habitPct}
            sx={{ height: 6, borderRadius: 3, mt: 1.5, backgroundColor: "rgba(255,255,255,0.08)",
              "& .MuiLinearProgress-bar": { backgroundColor: habitPct === 100 ? "#4ade80" : "#60a5fa", borderRadius: 3 } }} />
          <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 11, mt: 0.5 }}>{habitPct.toFixed(0)}% complete</Typography>
          <Typography sx={{ color: "rgba(255,255,255,0.25)", fontSize: 10, mt: 1 }}>
            Productivity: <span style={{ color: '#4ade80', fontWeight: 600 }}>{hp.avgProductivity}%</span>
          </Typography>
        </Card>

        {/* Habit Productivity */}
        <Card title="Habit Productivity" onClick={() => setOpenProductivity(true)}>
          <Typography sx={{ color: prodColor(hp.avgProductivity), fontWeight: 700, fontSize: 28 }}>
            {hp.avgProductivity}
            <span style={{ color: "rgba(255,255,255,0.3)", fontSize: 16 }}>%</span>
          </Typography>
          <Box sx={{ display: "flex", gap: 2, mt: 0.5 }}>
            <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 11 }}>
              {hp.done}/{hp.total} done
            </Typography>
            <Typography sx={{ color: prodColor(hp.completionPct), fontSize: 11 }}>
              {hp.completionPct}% completion
            </Typography>
          </Box>
          <Typography sx={{ color: "rgba(255,255,255,0.25)", fontSize: 11, mt: 0.5 }}>
            {moment(startDate).format('MMM DD')} - {moment(endDate).format('MMM DD')} · Click to analyse
          </Typography>
        </Card>

        {/* Monthly Budget */}
        <Card title="Monthly Budget" onClick={() => navigate("/budget")}>
          {data.expenses.budget > 0 ? (
            <>
              <Typography sx={{ color: data.expenses.pct >= 100 ? "#f87171" : "white", fontWeight: 700, fontSize: 22 }}>
                ₹{data.expenses.spent.toLocaleString("en-IN")}
                <span style={{ color: "rgba(255,255,255,0.3)", fontSize: 14 }}> / ₹{data.expenses.budget.toLocaleString("en-IN")}</span>
              </Typography>
              <LinearProgress variant="determinate" value={data.expenses.pct}
                sx={{ height: 6, borderRadius: 3, mt: 1.5, backgroundColor: "rgba(255,255,255,0.08)",
                  "& .MuiLinearProgress-bar": { backgroundColor: data.expenses.pct >= 100 ? "#f87171" : data.expenses.pct > 80 ? "#fbbf24" : "#4ade80", borderRadius: 3 } }} />
              <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 11, mt: 0.5 }}>{data.expenses.pct.toFixed(0)}% used</Typography>
            </>
          ) : (
            <>
              <Typography sx={{ color: "white", fontWeight: 700, fontSize: 22 }}>₹{data.expenses.spent.toLocaleString("en-IN")}</Typography>
              <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 12, mt: 1 }}>No budget set this month</Typography>
            </>
          )}
        </Card>

        {/* Patterns */}
        <Card title="Patterns" onClick={() => navigate("/patterns")}>
          <Typography sx={{ color: "#c084fc", fontWeight: 700, fontSize: 28 }}>{data.patterns.active}</Typography>
          <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 12, mt: 1 }}>
            active · {data.patterns.total} total
          </Typography>
        </Card>

        {/* Journal */}
        <Card title="Journal" onClick={() => navigate("/journal")}>
          <Box sx={{ display: "flex", alignItems: "baseline", gap: 1 }}>
            <Typography sx={{ color: "#a78bfa", fontWeight: 700, fontSize: 28 }}>{data.journal.streak}</Typography>
            <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 14 }}>day streak</Typography>
          </Box>
          <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 12, mt: 0.5 }}>
            {data.journal.lastEntry ? `Last: ${moment(data.journal.lastEntry).format("DD MMM")}` : "No entries yet"}
          </Typography>
        </Card>

        {/* Goals */}
        <Card title="Active Goals" onClick={() => navigate("/goals/choose")}>
          <Typography sx={{ color: "white", fontWeight: 700, fontSize: 28 }}>{data.goals.active}</Typography>
          <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 12, mt: 0.5 }}>in progress</Typography>
        </Card>

        {/* Network */}
        <Card title="Network" onClick={() => navigate("/network")}>
          <Typography sx={{ color: data.network.followUpsDue > 0 ? "#f87171" : "white", fontWeight: 700, fontSize: 28 }}>
            {data.network.followUpsDue}
          </Typography>
          <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 12, mt: 0.5 }}>follow-up{data.network.followUpsDue !== 1 ? "s" : ""} due this week</Typography>
        </Card>

        {/* Learning */}
        <Card title="Learning" onClick={() => navigate("/learning")}>
          <Typography sx={{ color: "#60a5fa", fontWeight: 700, fontSize: 28 }}>{data.learning.thisMonth}</Typography>
          <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 12, mt: 0.5 }}>reflections this month</Typography>
        </Card>

      </Box>

      {/* Habits Detail Modal */}
      <Dialog open={openHabitsDetail} onClose={() => setOpenHabitsDetail(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ backgroundColor: "#0d0a3a", color: "#4ade80", fontWeight: 700 }}>
          Habits by Goal ({moment(startDate).format('MMM DD')} - {moment(endDate).format('MMM DD')})
        </DialogTitle>
        <DialogContent sx={{ backgroundColor: "#0d0a3a", color: "white", pt: 2 }}>
          {data?.habitsByGoal && data.habitsByGoal.length > 0 ? (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {data.habitsByGoal.map((goal) => {
                const goalHabitPct = goal.total > 0 ? (goal.completed / goal.total) * 100 : 0;
                return (
                  <Box key={goal.goalId} sx={{ p: 2, backgroundColor: "#12094f", borderRadius: 1, border: "1px solid rgba(255,255,255,0.1)" }}>
                    <Typography sx={{ color: "#4ade80", fontWeight: 600, mb: 1 }}>
                      {goal.goalTitle}
                    </Typography>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1 }}>
                      <Typography sx={{ color: "white", fontWeight: 700, fontSize: 20 }}>
                        {goal.completed}/{goal.total}
                      </Typography>
                      <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: 12 }}>
                        ({goalHabitPct.toFixed(0)}%)
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={goalHabitPct}
                      sx={{
                        height: 5,
                        borderRadius: 3,
                        backgroundColor: "rgba(255,255,255,0.08)",
                        "& .MuiLinearProgress-bar": {
                          backgroundColor: goalHabitPct === 100 ? "#4ade80" : "#60a5fa",
                          borderRadius: 3,
                        },
                      }}
                    />
                    <Box sx={{ display: "flex", gap: 3, mt: 1 }}>
                      <Typography sx={{ color: "#4ade80", fontSize: 11 }}>
                        ✓ Completed: {goal.completed}
                      </Typography>
                      <Typography sx={{ color: "#f87171", fontSize: 11 }}>
                        ✗ Not Completed: {goal.total - goal.completed}
                      </Typography>
                    </Box>
                  </Box>
                );
              })}
            </Box>
          ) : (
            <Typography sx={{ color: "rgba(255,255,255,0.5)" }}>No habit data available for this date range</Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ backgroundColor: "#0d0a3a", p: 2 }}>
          <Button onClick={() => setOpenHabitsDetail(false)} sx={{ color: "#4ade80" }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {openProductivity && ReactDOM.createPortal(
        <HabitProductivityModal isOpen={openProductivity} closePopup={() => setOpenProductivity(false)} />,
        document.getElementById("modal") as HTMLElement
      )}
    </Box>
  );
};

export default LifeDashboard;
