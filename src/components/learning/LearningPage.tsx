import { useEffect, useState } from "react";
import ReactDOM from "react-dom";
import {
  Box, Button, Typography, Paper, Chip, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, FormControl, InputLabel,
  Select, MenuItem, Accordion, AccordionSummary, AccordionDetails,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useSelector } from "react-redux";
import moment from "moment";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import DeleteConfirmation from "../alerts/DeleteConfirmation";
import SuccessModel from "../alerts/Success";
import FailureModel from "../alerts/Failure";

ChartJS.register(ArcElement, Tooltip, Legend);

interface AuthState { token: null | string; }
interface LearningItem {
  _id: string; title: string; type: string; source: string; status: string;
  startDate: string; completedDate: string; keyTakeaways: string[]; tags: string[];
}
interface Stats { total: number; byStatus: Record<string, number>; byType: Record<string, number>; }

const TYPES = ['Book', 'Course', 'Video', 'Article', 'Podcast', 'Mentor'];
const STATUSES = ['Planned', 'InProgress', 'Completed'];
const STATUS_COLOR: Record<string, string> = { Planned: "#60a5fa", InProgress: "#fbbf24", Completed: "#4ade80" };
const TYPE_COLORS = ["#4ade80","#60a5fa","#f472b6","#fbbf24","#34d399","#a78bfa"];

const EMPTY = { title: "", type: "Book", source: "", status: "Planned", startDate: "", completedDate: "", keyTakeaways: [], tags: [] };

const fieldSx = {
  "& input, & textarea": { color: "white" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
  "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.5)" },
};

const LearningPage = () => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>((s) => s.auth.token);
  const [items, setItems] = useState<LearningItem[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [openForm, setOpenForm] = useState(false);
  const [form, setForm] = useState<any>({ ...EMPTY });
  const [editing, setEditing] = useState<LearningItem | null>(null);
  const [takeawayInput, setTakeawayInput] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [openDelete, setOpenDelete] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [isFailure, setIsFailure] = useState(false);
  const [failureMsg, setFailureMsg] = useState("");

  const fetchItems = async () => {
    try {
      const url = filterStatus !== "all" ? `http://localhost:3000/learning?status=${filterStatus}` : "http://localhost:3000/learning";
      const res = await fetch(url, { headers: { Authorization: `${token}` } });
      if (res.ok) setItems(await res.json());
    } catch { /* silent */ }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch("http://localhost:3000/learning/stats", { headers: { Authorization: `${token}` } });
      if (res.ok) setStats(await res.json());
    } catch { /* silent */ }
  };

  useEffect(() => { fetchItems(); fetchStats(); }, [filterStatus]);

  const handleOpenAdd = () => { setEditing(null); setForm({ ...EMPTY }); setTakeawayInput(""); setOpenForm(true); };
  const handleOpenEdit = (item: LearningItem) => {
    setEditing(item);
    setForm({ ...item, startDate: item.startDate ? moment(item.startDate).format("YYYY-MM-DD") : "", completedDate: item.completedDate ? moment(item.completedDate).format("YYYY-MM-DD") : "" });
    setTakeawayInput(""); setOpenForm(true);
  };

  const handleSubmit = async () => {
    try {
      const url = editing ? `http://localhost:3000/learning/${editing._id}` : "http://localhost:3000/learning";
      const res = await fetch(url, {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", Authorization: `${token}` },
        body: JSON.stringify(form),
      });
      if (res.ok) { setIsSuccess(true); setSuccessMsg(editing ? "Updated!" : "Added!"); fetchItems(); fetchStats(); setOpenForm(false); }
      else { const d = await res.json(); setIsFailure(true); setFailureMsg(d.error || "Failed"); }
    } catch { setIsFailure(true); setFailureMsg("An error occurred"); }
  };

  const handleDelete = async () => {
    try {
      const res = await fetch(`http://localhost:3000/learning/${deletingId}`, { method: "DELETE", headers: { Authorization: `${token}` } });
      if (res.ok) { setIsSuccess(true); setSuccessMsg("Deleted"); fetchItems(); fetchStats(); }
    } catch { /* silent */ }
    setOpenDelete(false);
  };

  const addTakeaway = () => {
    const t = takeawayInput.trim();
    if (t) setForm((p: any) => ({ ...p, keyTakeaways: [...p.keyTakeaways, t] }));
    setTakeawayInput("");
  };

  const typeKeys = stats ? Object.keys(stats.byType) : [];
  const typeChartData = {
    labels: typeKeys,
    datasets: [{ data: typeKeys.map((k) => stats!.byType[k]), backgroundColor: typeKeys.map((_, i) => TYPE_COLORS[i % TYPE_COLORS.length]), borderWidth: 0 }],
  };

  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap", mb: 2 }}>
        <Typography variant="h6" sx={{ color: "#4ade80", fontWeight: 700 }}>Learning</Typography>
        <FormControl size="small" sx={{ minWidth: 130 }}>
          <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
            sx={{ color: "white", "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.2)" }, "& .MuiSvgIcon-root": { color: "white" } }}>
            <MenuItem value="all">All</MenuItem>
            {STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </Select>
        </FormControl>
        <Button onClick={handleOpenAdd}
          sx={{ color: "#4ade80", border: "1px solid rgba(74,222,128,0.35)", fontSize: "13px",
            "&:hover": { border: "1px solid #4ade80", backgroundColor: "rgba(74,222,128,0.08)" } }}>
          + Add Learning
        </Button>
      </Box>

      {/* Stats row */}
      {stats && (
        <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap", mb: 3, alignItems: "flex-start" }}>
          <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
            {Object.entries(stats.byStatus).map(([status, count]) => (
              <Paper key={status} sx={{ backgroundColor: "#12094f", p: 2, borderRadius: 2, minWidth: 100 }}>
                <Typography sx={{ color: STATUS_COLOR[status] ?? "white", fontWeight: 700, fontSize: 20 }}>{count}</Typography>
                <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: 12 }}>{status}</Typography>
              </Paper>
            ))}
          </Box>
          {typeKeys.length > 0 && (
            <Box sx={{ width: 130, height: 130 }}>
              <Doughnut data={typeChartData} options={{ plugins: { legend: { display: false } }, cutout: "60%" }} />
            </Box>
          )}
          <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5, justifyContent: "center" }}>
            {typeKeys.map((k, i) => (
              <Box key={k} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Box sx={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: TYPE_COLORS[i % TYPE_COLORS.length] }} />
                <Typography sx={{ color: "rgba(255,255,255,0.7)", fontSize: 12 }}>{k}</Typography>
                <Typography sx={{ color: "white", fontSize: 12, fontWeight: 600 }}>{stats.byType[k]}</Typography>
              </Box>
            ))}
          </Box>
        </Box>
      )}

      {/* Items list */}
      {items.length > 0 ? (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          {items.map((item) => (
            <Accordion key={item._id} sx={{ backgroundColor: "#12094f", color: "white", "&:before": { display: "none" } }}>
              <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: "rgba(255,255,255,0.5)" }} />}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2, flex: 1, flexWrap: "wrap" }}>
                  <Chip label={item.type} size="small" sx={{ backgroundColor: "rgba(167,139,250,0.15)", color: "#a78bfa", fontSize: 11 }} />
                  <Typography sx={{ color: "white", fontWeight: 600 }}>{item.title}</Typography>
                  <Chip label={item.status} size="small"
                    sx={{ backgroundColor: `${STATUS_COLOR[item.status]}22`, color: STATUS_COLOR[item.status], border: `1px solid ${STATUS_COLOR[item.status]}55`, ml: "auto" }} />
                  <Box sx={{ display: "flex", gap: 0.5, ml: 1 }}>
                    <Button size="small" onClick={(e) => { e.stopPropagation(); handleOpenEdit(item); }} sx={{ color: "#60a5fa", minWidth: 0 }}>Edit</Button>
                    <Button size="small" onClick={(e) => { e.stopPropagation(); setDeletingId(item._id); setOpenDelete(true); }} sx={{ color: "#f87171", minWidth: 0 }}>Del</Button>
                  </Box>
                </Box>
              </AccordionSummary>
              <AccordionDetails sx={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
                {item.source && <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: 13, mb: 1 }}>Source: {item.source}</Typography>}
                {item.keyTakeaways.length > 0 && (
                  <Box>
                    <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: 12, mb: 0.5 }}>Key Takeaways</Typography>
                    {item.keyTakeaways.map((t, i) => (
                      <Typography key={i} sx={{ color: "rgba(255,255,255,0.8)", fontSize: 13, mb: 0.3 }}>• {t}</Typography>
                    ))}
                  </Box>
                )}
                {item.tags.length > 0 && (
                  <Box sx={{ display: "flex", gap: 0.5, mt: 1, flexWrap: "wrap" }}>
                    {item.tags.map((t) => <Chip key={t} label={t} size="small" sx={{ height: 18, fontSize: 10, backgroundColor: "rgba(74,222,128,0.1)", color: "#4ade80" }} />)}
                  </Box>
                )}
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
      ) : (
        <Typography sx={{ color: "rgba(255,255,255,0.4)", mt: 3 }}>
          Nothing added yet. Click "+ Add Learning" to log a book, course, or mentor.
        </Typography>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={openForm} onClose={() => setOpenForm(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ backgroundColor: "#0d0835", color: "#4ade80", fontWeight: 700 }}>
          {editing ? "Edit Learning" : "Add Learning"}
        </DialogTitle>
        <DialogContent sx={{ backgroundColor: "#0d0835" }}>
          <TextField label="Title *" value={form.title || ""} fullWidth margin="dense"
            onChange={(e) => setForm((p: any) => ({ ...p, title: e.target.value }))}
            sx={fieldSx} InputLabelProps={{ style: { color: "rgba(255,255,255,0.5)" } }} inputProps={{ style: { color: "white" } }} />
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1, mt: 1 }}>
            <FormControl size="small" sx={{ ...fieldSx }}>
              <InputLabel sx={{ color: "rgba(255,255,255,0.5)" }}>Type</InputLabel>
              <Select value={form.type || "Book"} label="Type" onChange={(e) => setForm((p: any) => ({ ...p, type: e.target.value }))}
                sx={{ color: "white", "& .MuiSvgIcon-root": { color: "white" }, "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" } }}>
                {TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </Select>
            </FormControl>
            <FormControl size="small">
              <InputLabel sx={{ color: "rgba(255,255,255,0.5)" }}>Status</InputLabel>
              <Select value={form.status || "Planned"} label="Status" onChange={(e) => setForm((p: any) => ({ ...p, status: e.target.value }))}
                sx={{ color: "white", "& .MuiSvgIcon-root": { color: "white" }, "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" } }}>
                {STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </Select>
            </FormControl>
            <TextField label="Source / URL" value={form.source || ""} size="small"
              onChange={(e) => setForm((p: any) => ({ ...p, source: e.target.value }))}
              sx={fieldSx} InputLabelProps={{ style: { color: "rgba(255,255,255,0.5)" } }} inputProps={{ style: { color: "white" } }} />
            <TextField label="Start Date" type="date" value={form.startDate || ""} size="small"
              onChange={(e) => setForm((p: any) => ({ ...p, startDate: e.target.value }))}
              sx={fieldSx} InputLabelProps={{ shrink: true, style: { color: "rgba(255,255,255,0.5)" } }} inputProps={{ style: { color: "white" } }} />
            <TextField label="Completed Date" type="date" value={form.completedDate || ""} size="small"
              onChange={(e) => setForm((p: any) => ({ ...p, completedDate: e.target.value }))}
              sx={fieldSx} InputLabelProps={{ shrink: true, style: { color: "rgba(255,255,255,0.5)" } }} inputProps={{ style: { color: "white" } }} />
          </Box>
          <Box sx={{ display: "flex", gap: 1, mt: 1.5, alignItems: "center" }}>
            <TextField size="small" value={takeawayInput} onChange={(e) => setTakeawayInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTakeaway(); } }}
              placeholder="Key takeaway, press Enter" sx={{ ...fieldSx, flex: 1 }} inputProps={{ style: { color: "white" } }} />
            <Button size="small" onClick={addTakeaway} sx={{ color: "#a78bfa", border: "1px solid rgba(167,139,250,0.35)" }}>Add</Button>
          </Box>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5, mt: 1 }}>
            {(form.keyTakeaways || []).map((t: string, i: number) => (
              <Box key={i} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Typography sx={{ color: "rgba(255,255,255,0.7)", fontSize: 13, flex: 1 }}>• {t}</Typography>
                <Button size="small" onClick={() => setForm((p: any) => ({ ...p, keyTakeaways: p.keyTakeaways.filter((_: string, idx: number) => idx !== i) }))}
                  sx={{ color: "#f87171", minWidth: 0, fontSize: 10 }}>✕</Button>
              </Box>
            ))}
          </Box>
        </DialogContent>
        <DialogActions sx={{ backgroundColor: "#0d0835" }}>
          <Button onClick={() => setOpenForm(false)} sx={{ color: "rgba(255,255,255,0.5)" }}>Cancel</Button>
          <Button onClick={handleSubmit} sx={{ color: "#4ade80" }}>{editing ? "Update" : "Add"}</Button>
        </DialogActions>
      </Dialog>

      {openDelete && ReactDOM.createPortal(<DeleteConfirmation message="Delete this learning item?" onCancel={() => setOpenDelete(false)} onConfirm={handleDelete} />, document.getElementById("alert") as HTMLElement)}
      {isSuccess && ReactDOM.createPortal(<SuccessModel message={successMsg} isOpen={isSuccess} onClose={() => setIsSuccess(false)} />, document.getElementById("success-alert") as HTMLElement)}
      {isFailure && ReactDOM.createPortal(<FailureModel message={failureMsg} openModel={isFailure} onClose={() => setIsFailure(false)} />, document.getElementById("failure-alert") as HTMLElement)}
    </Box>
  );
};

export default LearningPage;
