import { useEffect, useState } from "react";
import ReactDOM from "react-dom";
import {
  Box, Button, Typography, LinearProgress, TextField,
  Paper, Chip,
} from "@mui/material";
import { useSelector } from "react-redux";
import moment from "moment";
import SetBudget from "./SetBudget";
import SuccessModel from "../alerts/Success";
import FailureModel from "../alerts/Failure";

interface AuthState { token: null | string; }

interface BreakdownItem {
  category: string;
  limit: number;
  spent: number;
  overBudget: boolean;
}

interface BudgetData {
  month: string;
  totalLimit: number;
  totalSpent: number;
  remaining: number;
  overBudget: boolean;
  breakdown: BreakdownItem[];
}

const CATEGORY_COLORS: Record<string, string> = {
  Food: "#4ade80", Transport: "#60a5fa", Entertainment: "#f472b6",
  Health: "#34d399", Shopping: "#fbbf24", Bills: "#f87171", Other: "#a78bfa",
};

const BudgetOverview = () => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>((s) => s.auth.token);
  const [month, setMonth] = useState(moment().format("YYYY-MM"));
  const [data, setData] = useState<BudgetData | null>(null);
  const [openSet, setOpenSet] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [isFailure, setIsFailure] = useState(false);
  const [failureMsg, setFailureMsg] = useState("");

  const fetchData = async () => {
    try {
      const res = await fetch(`http://localhost:3000/budgets/vs-actual?month=${month}`, {
        headers: { Authorization: `${token}` },
      });
      const d = await res.json();
      if (res.ok) setData(d);
    } catch { /* silent */ }
  };

  useEffect(() => { fetchData(); }, [month]);

  const usedPct = data && data.totalLimit > 0
    ? Math.min((data.totalSpent / data.totalLimit) * 100, 100)
    : 0;

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap", mb: 3 }}>
        <Typography variant="h6" sx={{ color: "#4ade80", fontWeight: 700 }}>Budget</Typography>
        <TextField
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          size="small"
          InputLabelProps={{ shrink: true }}
          sx={{ "& input": { color: "white" }, "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.2)" } }}
        />
        <Button
          onClick={() => setOpenSet(true)}
          sx={{ color: "#4ade80", border: "1px solid rgba(74,222,128,0.35)", fontSize: "13px",
            "&:hover": { border: "1px solid #4ade80", backgroundColor: "rgba(74,222,128,0.08)" } }}
        >
          Set Budget
        </Button>
      </Box>

      {data && (
        <>
          {/* Overall summary card */}
          <Paper sx={{ backgroundColor: "#12094f", p: 2.5, mb: 3, borderRadius: 2 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1, flexWrap: "wrap", gap: 1 }}>
              <Typography sx={{ color: "white", fontWeight: 600 }}>
                Monthly Overview — {month}
              </Typography>
              {data.overBudget && (
                <Chip label="OVER BUDGET" size="small"
                  sx={{ backgroundColor: "rgba(239,68,68,0.2)", color: "#f87171", border: "1px solid rgba(239,68,68,0.4)" }} />
              )}
            </Box>
            <Box sx={{ display: "flex", gap: 4, flexWrap: "wrap", mb: 2 }}>
              {[
                { label: "Budget", value: data.totalLimit, color: "#60a5fa" },
                { label: "Spent", value: data.totalSpent, color: data.overBudget ? "#f87171" : "#4ade80" },
                { label: "Remaining", value: data.remaining, color: data.remaining < 0 ? "#f87171" : "#34d399" },
              ].map(({ label, value, color }) => (
                <Box key={label}>
                  <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: 12 }}>{label}</Typography>
                  <Typography sx={{ color, fontWeight: 700, fontSize: 20 }}>
                    ₹{value.toLocaleString("en-IN")}
                  </Typography>
                </Box>
              ))}
            </Box>
            {data.totalLimit > 0 && (
              <Box>
                <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                  <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: 12 }}>Used</Typography>
                  <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: 12 }}>{usedPct.toFixed(1)}%</Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={usedPct}
                  sx={{
                    height: 8, borderRadius: 4,
                    backgroundColor: "rgba(255,255,255,0.1)",
                    "& .MuiLinearProgress-bar": {
                      backgroundColor: data.overBudget ? "#f87171" : usedPct > 80 ? "#fbbf24" : "#4ade80",
                      borderRadius: 4,
                    },
                  }}
                />
              </Box>
            )}
          </Paper>

          {/* Per-category breakdown */}
          <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: 13, mb: 1.5 }}>
            Category Breakdown
          </Typography>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
            {data.breakdown.filter((b) => b.spent > 0 || b.limit > 0).map((b) => {
              const pct = b.limit > 0 ? Math.min((b.spent / b.limit) * 100, 100) : 0;
              const color = CATEGORY_COLORS[b.category] ?? "#a78bfa";
              return (
                <Paper key={b.category} sx={{ backgroundColor: "#12094f", p: 2, borderRadius: 2, border: b.overBudget ? "1px solid rgba(239,68,68,0.4)" : "1px solid transparent" }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5, flexWrap: "wrap", gap: 1 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Box sx={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: color }} />
                      <Typography sx={{ color: "white", fontWeight: 600, fontSize: 14 }}>{b.category}</Typography>
                      {b.overBudget && <Chip label="Over" size="small" sx={{ height: 18, fontSize: 10, backgroundColor: "rgba(239,68,68,0.2)", color: "#f87171" }} />}
                    </Box>
                    <Typography sx={{ color: "rgba(255,255,255,0.7)", fontSize: 13 }}>
                      ₹{b.spent.toLocaleString("en-IN")}
                      {b.limit > 0 && <span style={{ color: "rgba(255,255,255,0.4)" }}> / ₹{b.limit.toLocaleString("en-IN")}</span>}
                    </Typography>
                  </Box>
                  {b.limit > 0 && (
                    <LinearProgress
                      variant="determinate"
                      value={pct}
                      sx={{
                        height: 5, borderRadius: 4,
                        backgroundColor: "rgba(255,255,255,0.08)",
                        "& .MuiLinearProgress-bar": {
                          backgroundColor: b.overBudget ? "#f87171" : color,
                          borderRadius: 4,
                        },
                      }}
                    />
                  )}
                </Paper>
              );
            })}
          </Box>

          {data.breakdown.every((b) => b.spent === 0 && b.limit === 0) && (
            <Typography sx={{ color: "rgba(255,255,255,0.4)", mt: 2 }}>
              No budget or expenses set for {month}. Click "Set Budget" to start.
            </Typography>
          )}
        </>
      )}

      {openSet && ReactDOM.createPortal(
        <SetBudget
          isOpen={openSet}
          closePopup={() => setOpenSet(false)}
          month={month}
          onSaved={fetchData}
          onSuccess={(s, m) => { setIsSuccess(s); setSuccessMsg(m); }}
          onFailure={(s, m) => { setIsFailure(s); setFailureMsg(m); }}
        />,
        document.getElementById("modal") as HTMLElement
      )}

      {isSuccess && ReactDOM.createPortal(
        <SuccessModel message={successMsg} isOpen={isSuccess} onClose={() => setIsSuccess(false)} />,
        document.getElementById("success-alert") as HTMLElement
      )}
      {isFailure && ReactDOM.createPortal(
        <FailureModel message={failureMsg} openModel={isFailure} onClose={() => setIsFailure(false)} />,
        document.getElementById("failure-alert") as HTMLElement
      )}
    </Box>
  );
};

export default BudgetOverview;
