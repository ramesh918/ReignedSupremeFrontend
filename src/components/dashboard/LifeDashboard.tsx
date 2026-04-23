import { useEffect, useState } from "react";
import { Box, Typography, Paper, LinearProgress, CircularProgress } from "@mui/material";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import moment from "moment";

interface AuthState { token: null | string; }

interface DashboardData {
  habits: { done: number; total: number };
  expenses: { spent: number; budget: number; pct: number };
  portfolio: { totalInvested: number; stockCount: number };
  journal: { streak: number; lastEntry: string | null };
  goals: { active: number };
  network: { followUpsDue: number };
  learning: { inProgress: number };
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

const LifeDashboard = () => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>((s) => s.auth.token);
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch_ = async () => {
      try {
        const res = await fetch("http://localhost:3000/dashboard/summary", { headers: { Authorization: `${token}` } });
        if (res.ok) setData(await res.json());
      } catch { /* silent */ }
      setLoading(false);
    };
    fetch_();
  }, []);

  if (loading) return <Box sx={{ display: "flex", justifyContent: "center", mt: 6 }}><CircularProgress sx={{ color: "#4ade80" }} /></Box>;
  if (!data) return null;

  const habitPct = data.habits.total > 0 ? (data.habits.done / data.habits.total) * 100 : 0;

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ color: "#4ade80", fontWeight: 700 }}>Life Dashboard</Typography>
        <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 13 }}>
          {moment().format("dddd, DD MMMM YYYY")}
        </Typography>
      </Box>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>

        {/* Habits */}
        <Card title="Today's Habits" onClick={() => navigate("/habits/choose")}>
          <Typography sx={{ color: "white", fontWeight: 700, fontSize: 28 }}>
            {data.habits.done}<span style={{ color: "rgba(255,255,255,0.3)", fontSize: 18 }}>/{data.habits.total}</span>
          </Typography>
          <LinearProgress variant="determinate" value={habitPct}
            sx={{ height: 6, borderRadius: 3, mt: 1.5, backgroundColor: "rgba(255,255,255,0.08)",
              "& .MuiLinearProgress-bar": { backgroundColor: habitPct === 100 ? "#4ade80" : "#60a5fa", borderRadius: 3 } }} />
          <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 11, mt: 0.5 }}>{habitPct.toFixed(0)}% complete</Typography>
        </Card>

        {/* Expenses */}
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

        {/* Portfolio */}
        <Card title="Stock Portfolio" onClick={() => navigate("/stocks")}>
          <Typography sx={{ color: "white", fontWeight: 700, fontSize: 22 }}>₹{data.portfolio.totalInvested.toLocaleString("en-IN")}</Typography>
          <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 12, mt: 1 }}>
            {data.portfolio.stockCount} holding{data.portfolio.stockCount !== 1 ? "s" : ""}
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
          <Typography sx={{ color: "#fbbf24", fontWeight: 700, fontSize: 28 }}>{data.learning.inProgress}</Typography>
          <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 12, mt: 0.5 }}>in progress</Typography>
        </Card>

      </Box>
    </Box>
  );
};

export default LifeDashboard;
