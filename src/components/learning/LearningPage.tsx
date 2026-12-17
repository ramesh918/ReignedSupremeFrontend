import { useEffect, useState } from "react";
import ReactDOM from "react-dom";
import {
  Box, Button, Typography, Paper, Chip, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, FormControl, InputLabel,
  Select, MenuItem, Accordion, AccordionSummary, AccordionDetails, ToggleButton, ToggleButtonGroup,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useSelector } from "react-redux";
import moment from "moment";
import DeleteConfirmation from "../alerts/DeleteConfirmation";
import SuccessModel from "../alerts/Success";
import FailureModel from "../alerts/Failure";
import LearningsCardView from "./LearningsCardView";

interface AuthState { token: null | string; }
interface LearningItem {
  _id: string; title: string; learningType: string; content: string;
  keyInsights: string[]; actionItems: string[]; tags: string[]; createdAt: string;
}
interface Stats { total: number; byLearningType: Record<string, number>; }

const LEARNING_TYPES = ['Self-Reflection', 'From Mistakes', 'From Others', 'Self-Improvement'];
const TYPE_COLORS: Record<string, string> = {
  'Self-Reflection': '#60a5fa',
  'From Mistakes': '#f87171',
  'From Others': '#fbbf24',
  'Self-Improvement': '#4ade80',
};

const EMPTY = { title: "", learningType: "Self-Reflection", content: "", keyInsights: [], actionItems: [], tags: [] };

const fieldSx = {
  "& input, & textarea": { color: "white" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
  "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.5)" },
};

const LearningPage = () => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>((s) => s.auth.token);
  const [items, setItems] = useState<LearningItem[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [filterType, setFilterType] = useState("all");
  const [openForm, setOpenForm] = useState(false);
  const [form, setForm] = useState<any>({ ...EMPTY });
  const [editing, setEditing] = useState<LearningItem | null>(null);
  const [insightInput, setInsightInput] = useState("");
  const [actionInput, setActionInput] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [openDelete, setOpenDelete] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [isFailure, setIsFailure] = useState(false);
  const [failureMsg, setFailureMsg] = useState("");

  const fetchItems = async () => {
    try {
      const url = filterType !== "all" ? `http://localhost:3000/learning?learningType=${filterType}` : "http://localhost:3000/learning";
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

  useEffect(() => { fetchItems(); fetchStats(); }, [filterType]);

  const handleOpenAdd = () => { setEditing(null); setForm({ ...EMPTY }); setInsightInput(""); setActionInput(""); setOpenForm(true); };
  const handleOpenEdit = (item: LearningItem) => {
    setEditing(item);
    setForm({ ...item });
    setInsightInput(""); setActionInput(""); setOpenForm(true);
  };

  const handleSubmit = async () => {
    if (!form.title.trim()) { setIsFailure(true); setFailureMsg("Title is required"); return; }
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

  const addInsight = () => {
    const insight = insightInput.trim();
    if (insight) setForm((p: any) => ({ ...p, keyInsights: [...p.keyInsights, insight] }));
    setInsightInput("");
  };

  const addAction = () => {
    const action = actionInput.trim();
    if (action) setForm((p: any) => ({ ...p, actionItems: [...p.actionItems, action] }));
    setActionInput("");
  };

  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap", mb: 2 }}>
        <Typography variant="h6" sx={{ color: "#60a5fa", fontWeight: 700 }}>Learning Journal</Typography>
        <ToggleButtonGroup value={filterType} exclusive onChange={(e, v) => v !== null && setFilterType(v)}
          sx={{ "& .MuiToggleButton-root": { color: "rgba(255,255,255,0.6)", border: "1px solid rgba(255,255,255,0.15)", fontSize: 12, py: 0.5, px: 1 }, "& .Mui-selected": { backgroundColor: "rgba(96,165,250,0.2)", color: "#60a5fa", borderColor: "#60a5fa" } }}>
          <ToggleButton value="all">All</ToggleButton>
          {LEARNING_TYPES.map((t) => <ToggleButton key={t} value={t}>{t}</ToggleButton>)}
        </ToggleButtonGroup>
        <Button onClick={handleOpenAdd}
          sx={{ color: "#60a5fa", border: "1px solid rgba(96,165,250,0.35)", fontSize: "13px", ml: "auto",
            "&:hover": { border: "1px solid #60a5fa", backgroundColor: "rgba(96,165,250,0.08)" } }}>
          + New Reflection
        </Button>
      </Box>

      {/* Stats row */}
      {stats && (
        <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", mb: 3 }}>
          <Paper sx={{ backgroundColor: "#12094f", p: 2, borderRadius: 2, minWidth: 120 }}>
            <Typography sx={{ color: "#60a5fa", fontWeight: 700, fontSize: 24 }}>{stats.total}</Typography>
            <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: 12 }}>Reflections</Typography>
          </Paper>
          {LEARNING_TYPES.map((type) => (
            <Paper key={type} sx={{ backgroundColor: "#12094f", p: 2, borderRadius: 2, minWidth: 120 }}>
              <Typography sx={{ color: TYPE_COLORS[type], fontWeight: 700, fontSize: 20 }}>{stats.byLearningType[type] || 0}</Typography>
              <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: 12 }}>{type}</Typography>
            </Paper>
          ))}
        </Box>
      )}

      {/* Items list */}
      {items.length > 0 ? (
        <LearningsCardView
          data={items}
          updateFunction={handleOpenEdit}
          deleteFunction={(id) => {
            setDeletingId(id);
            setOpenDelete(true);
          }}
        />
      ) : (
        <Typography sx={{ color: "rgba(255,255,255,0.4)", mt: 3 }}>
          No reflections yet. Start documenting your learnings and feedback to yourself.
        </Typography>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={openForm} onClose={() => setOpenForm(false)} fullWidth maxWidth="md">
        <DialogTitle sx={{ backgroundColor: "#0d0835", color: "#60a5fa", fontWeight: 700 }}>
          {editing ? "Edit Reflection" : "New Reflection"}
        </DialogTitle>
        <DialogContent sx={{ backgroundColor: "#0d0835", display: "flex", flexDirection: "column", gap: 2, pt: 2 }}>
          <TextField label="Title *" value={form.title || ""} fullWidth
            onChange={(e) => setForm((p: any) => ({ ...p, title: e.target.value }))}
            sx={fieldSx} placeholder="What did you learn or reflect on?" />

          <Box>
            <Typography sx={{ color: "rgba(255,255,255,0.7)", fontSize: 12, mb: 1 }}>Type</Typography>
            <ToggleButtonGroup fullWidth value={form.learningType || "Self-Reflection"} exclusive onChange={(e, v) => v && setForm((p: any) => ({ ...p, learningType: v }))}
              sx={{ "& .MuiToggleButton-root": { color: "rgba(255,255,255,0.6)", border: "1px solid rgba(255,255,255,0.15)", fontSize: 12 }, "& .Mui-selected": { backgroundColor: `${TYPE_COLORS[form.learningType]}22`, color: TYPE_COLORS[form.learningType], borderColor: TYPE_COLORS[form.learningType] } }}>
              {LEARNING_TYPES.map((t) => <ToggleButton key={t} value={t}>{t}</ToggleButton>)}
            </ToggleButtonGroup>
          </Box>

          <TextField label="Your Reflection" value={form.content || ""} fullWidth multiline rows={6}
            onChange={(e) => setForm((p: any) => ({ ...p, content: e.target.value }))}
            sx={fieldSx} placeholder="Write your detailed reflection, thoughts, and observations..." />

          <Box>
            <Typography sx={{ color: "rgba(255,255,255,0.7)", fontSize: 12, mb: 1 }}>Key Insights</Typography>
            <Box sx={{ display: "flex", gap: 1, mb: 1 }}>
              <TextField size="small" value={insightInput} onChange={(e) => setInsightInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addInsight(); } }}
                placeholder="Add an insight, press Enter" sx={{ ...fieldSx, flex: 1 }} />
              <Button size="small" onClick={addInsight} sx={{ color: "#60a5fa", border: "1px solid rgba(96,165,250,0.35)" }}>Add</Button>
            </Box>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
              {(form.keyInsights || []).map((insight: string, i: number) => (
                <Box key={i} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Typography sx={{ color: "rgba(255,255,255,0.7)", fontSize: 13, flex: 1 }}>💡 {insight}</Typography>
                  <Button size="small" onClick={() => setForm((p: any) => ({ ...p, keyInsights: p.keyInsights.filter((_: string, idx: number) => idx !== i) }))}
                    sx={{ color: "#f87171", minWidth: 0, fontSize: 10 }}>✕</Button>
                </Box>
              ))}
            </Box>
          </Box>

          <Box>
            <Typography sx={{ color: "rgba(255,255,255,0.7)", fontSize: 12, mb: 1 }}>Action Items (What will you do differently?)</Typography>
            <Box sx={{ display: "flex", gap: 1, mb: 1 }}>
              <TextField size="small" value={actionInput} onChange={(e) => setActionInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addAction(); } }}
                placeholder="Add an action item, press Enter" sx={{ ...fieldSx, flex: 1 }} />
              <Button size="small" onClick={addAction} sx={{ color: "#4ade80", border: "1px solid rgba(74,222,128,0.35)" }}>Add</Button>
            </Box>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
              {(form.actionItems || []).map((action: string, i: number) => (
                <Box key={i} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Typography sx={{ color: "rgba(255,255,255,0.7)", fontSize: 13, flex: 1 }}>✓ {action}</Typography>
                  <Button size="small" onClick={() => setForm((p: any) => ({ ...p, actionItems: p.actionItems.filter((_: string, idx: number) => idx !== i) }))}
                    sx={{ color: "#f87171", minWidth: 0, fontSize: 10 }}>✕</Button>
                </Box>
              ))}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ backgroundColor: "#0d0835" }}>
          <Button onClick={() => setOpenForm(false)} sx={{ color: "rgba(255,255,255,0.5)" }}>Cancel</Button>
          <Button onClick={handleSubmit} sx={{ color: "#60a5fa" }}>{editing ? "Update" : "Save"}</Button>
        </DialogActions>
      </Dialog>

      {openDelete && ReactDOM.createPortal(<DeleteConfirmation message="Delete this reflection?" onCancel={() => setOpenDelete(false)} onConfirm={handleDelete} />, document.getElementById("alert") as HTMLElement)}
      {isSuccess && ReactDOM.createPortal(<SuccessModel message={successMsg} isOpen={isSuccess} onClose={() => setIsSuccess(false)} />, document.getElementById("success-alert") as HTMLElement)}
      {isFailure && ReactDOM.createPortal(<FailureModel message={failureMsg} openModel={isFailure} onClose={() => setIsFailure(false)} />, document.getElementById("failure-alert") as HTMLElement)}
    </Box>
  );
};

export default LearningPage;
