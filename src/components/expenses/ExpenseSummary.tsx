import { FC } from "react";
import { Box, Typography, Paper } from "@mui/material";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const CATEGORY_COLORS: Record<string, string> = {
  Food: "#4ade80",
  Transport: "#60a5fa",
  Entertainment: "#f472b6",
  Health: "#34d399",
  Shopping: "#fbbf24",
  Bills: "#f87171",
  Other: "#a78bfa",
};

type SummaryItem = { _id: string; total: number };

type Props = {
  summary: SummaryItem[];
  total: number;
  month: string;
};

const ExpenseSummary: FC<Props> = ({ summary, total, month }) => {
  if (summary.length === 0) {
    return (
      <Typography sx={{ color: "rgba(255,255,255,0.4)", mt: 2 }}>
        No expenses for {month}.
      </Typography>
    );
  }

  const chartData = {
    labels: summary.map((s) => s._id),
    datasets: [{
      data: summary.map((s) => s.total),
      backgroundColor: summary.map((s) => CATEGORY_COLORS[s._id] ?? "#a78bfa"),
      borderWidth: 0,
    }],
  };

  return (
    <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap", alignItems: "flex-start", mt: 2 }}>
      <Box sx={{ width: 220, height: 220 }}>
        <Doughnut
          data={chartData}
          options={{
            plugins: { legend: { display: false } },
            cutout: "65%",
          }}
        />
      </Box>
      <Box>
        <Typography sx={{ color: "white", fontWeight: 700, fontSize: 20, mb: 1 }}>
          Total: ₹{total.toLocaleString("en-IN")}
        </Typography>
        {summary.map((s) => (
          <Box key={s._id} sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
            <Box sx={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: CATEGORY_COLORS[s._id] ?? "#a78bfa" }} />
            <Typography sx={{ color: "rgba(255,255,255,0.8)", fontSize: 14, minWidth: 100 }}>
              {s._id}
            </Typography>
            <Typography sx={{ color: "white", fontSize: 14, fontWeight: 600 }}>
              ₹{s.total.toLocaleString("en-IN")}
            </Typography>
            <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 12 }}>
              ({((s.total / total) * 100).toFixed(1)}%)
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default ExpenseSummary;
