import { useEffect, useState } from "react";
import ReactDOM from "react-dom";
import {
  Box, Button, Typography, Paper, Chip, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, FormControl, InputLabel,
  Select, MenuItem, Accordion, AccordionSummary, AccordionDetails,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useSelector } from "react-redux";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import DeleteConfirmation from "../alerts/DeleteConfirmation";
import SuccessModel from "../alerts/Success";
import FailureModel from "../alerts/Failure";
import IdeasCardView from "./IdeasCardView";

ChartJS.register(ArcElement, Tooltip, Legend);

interface AuthState { token: null | string; }
interface IdeaItem {
  _id: string; title: string; category: string; priority: string; status: string;
  description: string; actionPlan: string; benefits: string[]; tags: string[];
}
interface Stats {
  total: number;
  byStatus: Record<string, number>;
  byPriority: Record<string, number>;
  byCategory: Record<string, number>;
}

const CATEGORIES = ['Business', 'Personal', 'Tech', 'Creative', 'Health', 'Finance', 'Other'];
const PRIORITIES = ['Low', 'Medium', 'High'];
const STATUSES = ['Raw', 'Exploring', 'InProgress', 'Implemented', 'Discarded'];

const PRIORITY_COLOR: Record<string, string> = {
  Low: "#4ade80",
  Medium: "#fbbf24",
  High: "#f87171",
};
const STATUS_COLOR: Record<string, string> = {
  Raw: "#94a3b8",
  Exploring: "#60a5fa",
  InProgress: "#fbbf24",
  Implemented: "#4ade80",
  Discarded: "#f87171",
};
const CATEGORY_COLORS = ["#4ade80", "#60a5fa", "#f472b6", "#fbbf24", "#34d399", "#a78bfa", "#fb923c"];

const ACCENT = "#fbbf24";

const EMPTY = {
  title: "", category: "Business", priority: "Medium", status: "Raw",
  description: "", actionPlan: "", benefits: [], tags: [],
};

const fieldSx = {
  "& input, & textarea": { color: "white" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
  "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.5)" },
};

const IdeasPage = () => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>((s) => s.auth.token);
  const [items, setItems] = useState<IdeaItem[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [openForm, setOpenForm] = useState(false);
  const [form, setForm] = useState<any>({ ...EMPTY });
  const [editing, setEditing] = useState<IdeaItem | null>(null);
  const [benefitInput, setBenefitInput] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [openDelete, setOpenDelete] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [isFailure, setIsFailure] = useState(false);
  const [failureMsg, setFailureMsg] = useState("");

  const fetchItems = async () => {
    try {
      const url = filterStatus !== "all"
        ? `http://localhost:3000/ideas?status=${filterStatus}`
        : "http://localhost:3000/ideas";
      const res = await fetch(url, { headers: { Authorization: `${token}` } });
      if (res.ok) setItems(await res.json());
    } catch { /* silent */ }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch("http://localhost:3000/ideas/stats", { headers: { Authorization: `${token}` } });
      if (res.ok) setStats(await res.json());
    } catch { /* silent */ }
  };

  useEffect(() => { fetchItems(); fetchStats(); }, [filterStatus]);

  const handleOpenAdd = () => { setEditing(null); setForm({ ...EMPTY }); setBenefitInput(""); setOpenForm(true); };
  const handleOpenEdit = (item: IdeaItem) => {
    setEditing(item);
    setForm({ ...item });
    setBenefitInput(""); setOpenForm(true);
  };

  const handleSubmit = async () => {
    try {
      const url = editing ? `http://localhost:3000/ideas/${editing._id}` : "http://localhost:3000/ideas";
      const res = await fetch(url, {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", Authorization: `${token}` },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setIsSuccess(true); setSuccessMsg(editing ? "Updated!" : "Added!");
        fetchItems(); fetchStats(); setOpenForm(false);
      } else {
        const d = await res.json(); setIsFailure(true); setFailureMsg(d.error || "Failed");
      }
    } catch { setIsFailure(true); setFailureMsg("An error occurred"); }
  };

  const handleDelete = async () => {
    try {
      const res = await fetch(`http://localhost:3000/ideas/${deletingId}`, {
        method: "DELETE", headers: { Authorization: `${token}` },
      });
      if (res.ok) { setIsSuccess(true); setSuccessMsg("Deleted"); fetchItems(); fetchStats(); }
    } catch { /* silent */ }
    setOpenDelete(false);
  };

  const addBenefit = () => {
    const t = benefitInput.trim();
    if (t) setForm((p: any) => ({ ...p, benefits: [...p.benefits, t] }));
    setBenefitInput("");
  };

  const categoryKeys = stats ? Object.keys(stats.byCategory) : [];
  const categoryChartData = {
    labels: categoryKeys,
    datasets: [{
      data: categoryKeys.map((k) => stats!.byCategory[k]),
      backgroundColor: categoryKeys.map((_, i) => CATEGORY_COLORS[i % CATEGORY_COLORS.length]),
      borderWidth: 0,
    }],
  };

  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap", mb: 2 }}>
        <Typography variant="h6" sx={{ color: ACCENT, fontWeight: 700 }}>Ideas</Typography>
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <Select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            sx={{ color: "white", "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.2)" }, "& .MuiSvgIcon-root": { color: "white" } }}
          >
            <MenuItem value="all">All</MenuItem>
            {STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </Select>
        </FormControl>
        <Button
          onClick={handleOpenAdd}
          sx={{ color: ACCENT, border: `1px solid rgba(251,191,36,0.35)`, fontSize: "13px", "&:hover": { border: `1px solid ${ACCENT}`, backgroundColor: "rgba(251,191,36,0.08)" } }}
        >
          + Add Idea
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
          <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
            {Object.entries(stats.byPriority).map(([pri, count]) => (
              <Paper key={pri} sx={{ backgroundColor: "#12094f", p: 2, borderRadius: 2, minWidth: 80 }}>
                <Typography sx={{ color: PRIORITY_COLOR[pri] ?? "white", fontWeight: 700, fontSize: 20 }}>{count}</Typography>
                <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: 12 }}>{pri}</Typography>
              </Paper>
            ))}
          </Box>
          {categoryKeys.length > 0 && (
            <Box sx={{ width: 120, height: 120 }}>
              <Doughnut data={categoryChartData} options={{ plugins: { legend: { display: false } }, cutout: "60%" }} />
            </Box>
          )}
          <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5, justifyContent: "center" }}>
            {categoryKeys.map((k, i) => (
              <Box key={k} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Box sx={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: CATEGORY_COLORS[i % CATEGORY_COLORS.length] }} />
                <Typography sx={{ color: "rgba(255,255,255,0.7)", fontSize: 12 }}>{k}</Typography>
                <Typography sx={{ color: "white", fontSize: 12, fontWeight: 600 }}>{stats.byCategory[k]}</Typography>
              </Box>
            ))}
          </Box>
        </Box>
      )}

      {/* Items list */}
      {items.length > 0 ? (
        <IdeasCardView
          data={items}
          updateFunction={handleOpenEdit}
          deleteFunction={(id) => {
            setDeletingId(id);
            setOpenDelete(true);
          }}
        />
      ) : (
        <Typography sx={{ color: "rgba(255,255,255,0.4)", mt: 3 }}>
          No ideas yet. Click "+ Add Idea" to capture your first idea.
        </Typography>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={openForm} onClose={() => setOpenForm(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ backgroundColor: "#0d0835", color: ACCENT, fontWeight: 700 }}>
          {editing ? "Edit Idea" : "Add Idea"}
        </DialogTitle>
        <DialogContent sx={{ backgroundColor: "#0d0835" }}>
          <TextField
            label="Title *" value={form.title || ""} fullWidth margin="dense"
            onChange={(e) => setForm((p: any) => ({ ...p, title: e.target.value }))}
            sx={fieldSx} InputLabelProps={{ style: { color: "rgba(255,255,255,0.5)" } }} inputProps={{ style: { color: "white" } }}
          />
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1, mt: 1 }}>
            <FormControl size="small" sx={fieldSx}>
              <InputLabel sx={{ color: "rgba(255,255,255,0.5)" }}>Category</InputLabel>
              <Select value={form.category || "Business"} label="Category" onChange={(e) => setForm((p: any) => ({ ...p, category: e.target.value }))}
                sx={{ color: "white", "& .MuiSvgIcon-root": { color: "white" }, "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" } }}>
                {CATEGORIES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
              </Select>
            </FormControl>
            <FormControl size="small" sx={fieldSx}>
              <InputLabel sx={{ color: "rgba(255,255,255,0.5)" }}>Priority</InputLabel>
              <Select value={form.priority || "Medium"} label="Priority" onChange={(e) => setForm((p: any) => ({ ...p, priority: e.target.value }))}
                sx={{ color: "white", "& .MuiSvgIcon-root": { color: "white" }, "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" } }}>
                {PRIORITIES.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
              </Select>
            </FormControl>
            <FormControl size="small" sx={fieldSx}>
              <InputLabel sx={{ color: "rgba(255,255,255,0.5)" }}>Status</InputLabel>
              <Select value={form.status || "Raw"} label="Status" onChange={(e) => setForm((p: any) => ({ ...p, status: e.target.value }))}
                sx={{ color: "white", "& .MuiSvgIcon-root": { color: "white" }, "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" } }}>
                {STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </Select>
            </FormControl>
          </Box>
          <TextField
            label="Description" value={form.description || ""} fullWidth margin="dense" multiline rows={2}
            onChange={(e) => setForm((p: any) => ({ ...p, description: e.target.value }))}
            sx={fieldSx} InputLabelProps={{ style: { color: "rgba(255,255,255,0.5)" } }} inputProps={{ style: { color: "white" } }}
          />
          <TextField
            label="Action Plan" value={form.actionPlan || ""} fullWidth margin="dense" multiline rows={2}
            onChange={(e) => setForm((p: any) => ({ ...p, actionPlan: e.target.value }))}
            sx={fieldSx} InputLabelProps={{ style: { color: "rgba(255,255,255,0.5)" } }} inputProps={{ style: { color: "white" } }}
          />
          <Box sx={{ display: "flex", gap: 1, mt: 1.5, alignItems: "center" }}>
            <TextField
              size="small" value={benefitInput} onChange={(e) => setBenefitInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addBenefit(); } }}
              placeholder="Add benefit, press Enter" sx={{ ...fieldSx, flex: 1 }} inputProps={{ style: { color: "white" } }}
            />
            <Button size="small" onClick={addBenefit} sx={{ color: ACCENT, border: `1px solid rgba(251,191,36,0.35)` }}>Add</Button>
          </Box>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5, mt: 1 }}>
            {(form.benefits || []).map((b: string, i: number) => (
              <Box key={i} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Typography sx={{ color: "rgba(255,255,255,0.7)", fontSize: 13, flex: 1 }}>• {b}</Typography>
                <Button size="small"
                  onClick={() => setForm((p: any) => ({ ...p, benefits: p.benefits.filter((_: string, idx: number) => idx !== i) }))}
                  sx={{ color: "#f87171", minWidth: 0, fontSize: 10 }}>✕</Button>
              </Box>
            ))}
          </Box>
        </DialogContent>
        <DialogActions sx={{ backgroundColor: "#0d0835" }}>
          <Button onClick={() => setOpenForm(false)} sx={{ color: "rgba(255,255,255,0.5)" }}>Cancel</Button>
          <Button onClick={handleSubmit} sx={{ color: ACCENT }}>{editing ? "Update" : "Add"}</Button>
        </DialogActions>
      </Dialog>

      {openDelete && ReactDOM.createPortal(<DeleteConfirmation message="Delete this idea?" onCancel={() => setOpenDelete(false)} onConfirm={handleDelete} />, document.getElementById("alert") as HTMLElement)}
      {isSuccess && ReactDOM.createPortal(<SuccessModel message={successMsg} isOpen={isSuccess} onClose={() => setIsSuccess(false)} />, document.getElementById("success-alert") as HTMLElement)}
      {isFailure && ReactDOM.createPortal(<FailureModel message={failureMsg} openModel={isFailure} onClose={() => setIsFailure(false)} />, document.getElementById("failure-alert") as HTMLElement)}
    </Box>
  );
};

export default IdeasPage;
