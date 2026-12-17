import { FC, useState } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Box, Typography, Paper,
  Table, TableBody, TableCell, TableHead, TableRow, TableContainer,
  Chip, Tabs, Tab, CircularProgress,
} from "@mui/material";
import { useSelector } from "react-redux";
import moment from "moment";

interface AuthState { token: null | string; }

type StatRow = { total: number; done: number; completionPct: number; avgProductivity: number };
type ByDate  = StatRow & { date: string };
type ByGoal  = StatRow & { goal: string };
type ByWeek  = StatRow & { week: string };

interface ProductivityData {
  overall: StatRow;
  byDate:  ByDate[];
  byGoal:  ByGoal[];
  byWeek:  ByWeek[];
}

type Props = { isOpen: boolean; closePopup: () => void };

const prodColor = (v: number) =>
  v >= 80 ? "#4ade80" : v >= 50 ? "#fbbf24" : v > 0 ? "#f87171" : "rgba(255,255,255,0.3)";

const PctChip = ({ value, label }: { value: number; label?: string }) => (
  <Chip
    label={label ?? `${value}%`}
    size="small"
    sx={{
      fontSize: 11, height: 20,
      backgroundColor: `${prodColor(value)}20`,
      color: prodColor(value),
      border: `1px solid ${prodColor(value)}50`,
    }}
  />
);

const headSx = {
  color: "rgba(255,255,255,0.35)", fontSize: 11, fontWeight: 600,
  textTransform: "uppercase" as const, letterSpacing: "0.05em",
  borderBottom: "1px solid rgba(255,255,255,0.08)", py: 0.8, px: 1.5,
};
const cellSx = {
  color: "rgba(255,255,255,0.8)", fontSize: 13,
  borderBottom: "1px solid rgba(255,255,255,0.05)", py: 0.8, px: 1.5,
};

const StatCard = ({ label, value, color, sub }: { label: string; value: string | number; color: string; sub?: string }) => (
  <Paper sx={{ backgroundColor: "#1a0e6e", p: 2, borderRadius: 2, flex: "1 1 120px", minWidth: 120 }}>
    <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</Typography>
    <Typography sx={{ color, fontWeight: 700, fontSize: 26, mt: 0.5 }}>{value}</Typography>
    {sub && <Typography sx={{ color: "rgba(255,255,255,0.35)", fontSize: 11 }}>{sub}</Typography>}
  </Paper>
);

const HabitProductivityModal: FC<Props> = ({ isOpen, closePopup }) => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>((s) => s.auth.token);
  const [startDate, setStartDate] = useState(moment().subtract(6, "days").format("YYYY-MM-DD"));
  const [endDate,   setEndDate]   = useState(moment().format("YYYY-MM-DD"));
  const [data,      setData]      = useState<ProductivityData | null>(null);
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState("");
  const [tab,       setTab]       = useState(0);

  const analyse = async () => {
    if (!startDate || !endDate) { setError("Both dates required"); return; }
    if (startDate > endDate) { setError("Start date must be before end date"); return; }
    setError(""); setLoading(true); setData(null);
    try {
      const res = await fetch(
        `http://localhost:3000/habits/productivity-range?startDate=${startDate}&endDate=${endDate}`,
        { headers: { Authorization: `${token}` } }
      );
      const json = await res.json();
      if (res.ok) { setData(json); setTab(0); }
      else setError(json.error || "Failed to fetch");
    } catch { setError("An error occurred"); }
    setLoading(false);
  };

  const fieldSx = {
    "& input": { color: "white" },
    "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.2)" },
    "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.5)" },
  };

  return (
    <Dialog open={isOpen} onClose={closePopup} fullWidth maxWidth="md">
      <DialogTitle sx={{ backgroundColor: "#0d0835", color: "#4ade80", fontWeight: 700 }}>
        Habit Productivity Analyser
      </DialogTitle>
      <DialogContent sx={{ backgroundColor: "#0d0835", pt: "16px !important" }}>

        {/* Date pickers */}
        <Box sx={{ display: "flex", gap: 2, alignItems: "flex-end", mb: 2.5, flexWrap: "wrap" }}>
          <TextField
            label="Start Date"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            size="small"
            InputLabelProps={{ shrink: true, style: { color: "rgba(255,255,255,0.5)" } }}
            inputProps={{ style: { color: "white" } }}
            sx={fieldSx}
          />
          <TextField
            label="End Date"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            size="small"
            InputLabelProps={{ shrink: true, style: { color: "rgba(255,255,255,0.5)" } }}
            inputProps={{ style: { color: "white" } }}
            sx={fieldSx}
          />
          <Button
            onClick={analyse}
            disabled={loading}
            sx={{
              color: "#4ade80", border: "1px solid rgba(74,222,128,0.4)", px: 3,
              "&:hover": { backgroundColor: "rgba(74,222,128,0.08)", border: "1px solid #4ade80" },
              "&.Mui-disabled": { color: "rgba(255,255,255,0.3)", border: "1px solid rgba(255,255,255,0.1)" },
            }}
          >
            {loading ? <CircularProgress size={18} sx={{ color: "#4ade80" }} /> : "Analyse"}
          </Button>
          {error && <Typography sx={{ color: "#f87171", fontSize: 13 }}>{error}</Typography>}
        </Box>

        {data && (
          <>
            {/* Overall summary */}
            <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", mb: 3 }}>
              <StatCard label="Total Habits"    value={data.overall.total}          color="white" />
              <StatCard label="Done"            value={data.overall.done}           color="#4ade80" />
              <StatCard label="Completion"      value={`${data.overall.completionPct}%`} color={prodColor(data.overall.completionPct)} />
              <StatCard label="Avg Productivity" value={`${data.overall.avgProductivity}%`} color={prodColor(data.overall.avgProductivity)} sub="of done habits" />
            </Box>

            {/* Tabs */}
            <Tabs
              value={tab}
              onChange={(_, v) => setTab(v)}
              sx={{
                mb: 1.5,
                "& .MuiTab-root": { color: "rgba(255,255,255,0.4)", fontSize: 13, textTransform: "none", minWidth: 0, px: 2 },
                "& .Mui-selected": { color: "#4ade80 !important" },
                "& .MuiTabs-indicator": { backgroundColor: "#4ade80" },
              }}
            >
              <Tab label={`By Day (${data.byDate.length})`} />
              <Tab label={`By Goal (${data.byGoal.length})`} />
              <Tab label={`By Week (${data.byWeek.length})`} />
            </Tabs>

            {/* By Day */}
            {tab === 0 && (
              <Paper sx={{ backgroundColor: "#12094f", borderRadius: 2, overflow: "hidden" }}>
                <TableContainer sx={{ maxHeight: 380 }}>
                  <Table size="small" stickyHeader>
                    <TableHead>
                      <TableRow sx={{ "& th": { backgroundColor: "#12094f" } }}>
                        <TableCell sx={headSx}>Date</TableCell>
                        <TableCell sx={{ ...headSx, textAlign: "right" }}>Total</TableCell>
                        <TableCell sx={{ ...headSx, textAlign: "right" }}>Done</TableCell>
                        <TableCell sx={headSx}>Completion</TableCell>
                        <TableCell sx={headSx}>Avg Productivity</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {data.byDate.map((row) => (
                        <TableRow key={row.date} sx={{ "&:hover": { backgroundColor: "rgba(255,255,255,0.03)" } }}>
                          <TableCell sx={cellSx}>{moment(row.date).format("ddd, DD MMM YYYY")}</TableCell>
                          <TableCell sx={{ ...cellSx, textAlign: "right" }}>{row.total}</TableCell>
                          <TableCell sx={{ ...cellSx, textAlign: "right", color: "#4ade80" }}>{row.done}</TableCell>
                          <TableCell sx={cellSx}><PctChip value={row.completionPct} /></TableCell>
                          <TableCell sx={cellSx}>
                            {row.done > 0 ? <PctChip value={row.avgProductivity} /> : <Typography sx={{ color: "rgba(255,255,255,0.25)", fontSize: 12 }}>—</Typography>}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Paper>
            )}

            {/* By Goal */}
            {tab === 1 && (
              <Paper sx={{ backgroundColor: "#12094f", borderRadius: 2, overflow: "hidden" }}>
                <TableContainer sx={{ maxHeight: 380 }}>
                  <Table size="small" stickyHeader>
                    <TableHead>
                      <TableRow sx={{ "& th": { backgroundColor: "#12094f" } }}>
                        <TableCell sx={headSx}>Goal</TableCell>
                        <TableCell sx={{ ...headSx, textAlign: "right" }}>Total</TableCell>
                        <TableCell sx={{ ...headSx, textAlign: "right" }}>Done</TableCell>
                        <TableCell sx={headSx}>Completion</TableCell>
                        <TableCell sx={headSx}>Avg Productivity</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {data.byGoal.map((row, i) => (
                        <TableRow key={i} sx={{ "&:hover": { backgroundColor: "rgba(255,255,255,0.03)" } }}>
                          <TableCell sx={{ ...cellSx, color: "#60a5fa", maxWidth: 260, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {row.goal}
                          </TableCell>
                          <TableCell sx={{ ...cellSx, textAlign: "right" }}>{row.total}</TableCell>
                          <TableCell sx={{ ...cellSx, textAlign: "right", color: "#4ade80" }}>{row.done}</TableCell>
                          <TableCell sx={cellSx}><PctChip value={row.completionPct} /></TableCell>
                          <TableCell sx={cellSx}><PctChip value={row.avgProductivity} /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Paper>
            )}

            {/* By Week (7-day periods) */}
            {tab === 2 && (
              <Paper sx={{ backgroundColor: "#12094f", borderRadius: 2, overflow: "hidden" }}>
                <TableContainer sx={{ maxHeight: 380 }}>
                  <Table size="small" stickyHeader>
                    <TableHead>
                      <TableRow sx={{ "& th": { backgroundColor: "#12094f" } }}>
                        <TableCell sx={headSx}>Period</TableCell>
                        <TableCell sx={{ ...headSx, textAlign: "right" }}>Total</TableCell>
                        <TableCell sx={{ ...headSx, textAlign: "right" }}>Done</TableCell>
                        <TableCell sx={headSx}>Completion</TableCell>
                        <TableCell sx={headSx}>Avg Productivity</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {data.byWeek.map((row, i) => (
                        <TableRow key={i} sx={{ "&:hover": { backgroundColor: "rgba(255,255,255,0.03)" } }}>
                          <TableCell sx={{ ...cellSx, color: "#a78bfa" }}>{row.week}</TableCell>
                          <TableCell sx={{ ...cellSx, textAlign: "right" }}>{row.total}</TableCell>
                          <TableCell sx={{ ...cellSx, textAlign: "right", color: "#4ade80" }}>{row.done}</TableCell>
                          <TableCell sx={cellSx}><PctChip value={row.completionPct} /></TableCell>
                          <TableCell sx={cellSx}><PctChip value={row.avgProductivity} /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Paper>
            )}

            {data.overall.total === 0 && (
              <Typography sx={{ color: "rgba(255,255,255,0.3)", mt: 2, fontSize: 14 }}>
                No habits found for the selected date range.
              </Typography>
            )}
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ backgroundColor: "#0d0835" }}>
        <Button onClick={closePopup} sx={{ color: "rgba(255,255,255,0.5)" }}>Close</Button>
      </DialogActions>
    </Dialog>
  );
};

export default HabitProductivityModal;
