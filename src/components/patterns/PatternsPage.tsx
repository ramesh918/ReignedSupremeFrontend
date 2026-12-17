import { useEffect, useState } from "react";
import ReactDOM from "react-dom";
import {
  Box, Button, Typography, Paper, Chip, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, FormControl, InputLabel,
  Select, MenuItem, Accordion, AccordionSummary, AccordionDetails,
  ToggleButton, ToggleButtonGroup,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useSelector } from "react-redux";
import DeleteConfirmation from "../alerts/DeleteConfirmation";
import SuccessModel from "../alerts/Success";
import FailureModel from "../alerts/Failure";
import PatternsCardView from "./PatternsCardView";

interface AuthState { token: null | string; }

interface PatternItem {
  _id: string;
  title: string;
  origin: string;
  type: string;
  action: string;
  status: string;
  description: string;
  triggers: string[];
  advantages: string[];
  disadvantages: string[];
  tags: string[];
}

interface Stats {
  total: number;
  byType: Record<string, number>;
  byOrigin: Record<string, number>;
  byAction: Record<string, number>;
  byStatus: Record<string, number>;
}

const ORIGINS  = ['Brain', 'Body'];
const TYPES    = ['Good', 'Bad', 'Neutral'];
const ACTIONS  = ['Enforce', 'Decrease', 'Monitor'];
const STATUSES = ['Active', 'Working', 'Transformed'];

const ACCENT = "#c084fc";

const TYPE_COLOR: Record<string, string> = {
  Good:    "#4ade80",
  Bad:     "#f87171",
  Neutral: "#94a3b8",
};
const ACTION_COLOR: Record<string, string> = {
  Enforce:  "#4ade80",
  Decrease: "#f87171",
  Monitor:  "#fbbf24",
};
const STATUS_COLOR: Record<string, string> = {
  Active:      "#60a5fa",
  Working:     "#fbbf24",
  Transformed: "#4ade80",
};
const ORIGIN_COLOR: Record<string, string> = {
  Brain: "#c084fc",
  Body:  "#38bdf8",
};

const EMPTY = {
  title: "", origin: "Brain", type: "Neutral", action: "Monitor",
  status: "Active", description: "", triggers: [], advantages: [], disadvantages: [], tags: [],
};

const fieldSx = {
  "& input, & textarea": { color: "white" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
  "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.5)" },
};

const selectSx = {
  color: "white",
  "& .MuiSvgIcon-root": { color: "white" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
};

const StatCard = ({ label, value, color }: { label: string; value: number; color: string }) => (
  <Paper sx={{ backgroundColor: "#12094f", p: 1.5, borderRadius: 2, minWidth: 80, textAlign: "center" }}>
    <Typography sx={{ color, fontWeight: 700, fontSize: 22 }}>{value}</Typography>
    <Typography sx={{ color: "rgba(255,255,255,0.45)", fontSize: 11 }}>{label}</Typography>
  </Paper>
);

const PatternsPage = () => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>((s) => s.auth.token);
  const [items, setItems] = useState<PatternItem[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [filterType, setFilterType] = useState("all");
  const [openForm, setOpenForm] = useState(false);
  const [form, setForm] = useState<any>({ ...EMPTY });
  const [editing, setEditing] = useState<PatternItem | null>(null);
  const [triggerInput, setTriggerInput] = useState("");
  const [advantageInput, setAdvantageInput] = useState("");
  const [disadvantageInput, setDisadvantageInput] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [openDelete, setOpenDelete] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [isFailure, setIsFailure] = useState(false);
  const [failureMsg, setFailureMsg] = useState("");

  const fetchItems = async () => {
    try {
      const url = filterType !== "all"
        ? `http://localhost:3000/patterns?type=${filterType}`
        : "http://localhost:3000/patterns";
      const res = await fetch(url, { headers: { Authorization: `${token}` } });
      if (res.ok) setItems(await res.json());
    } catch { /* silent */ }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch("http://localhost:3000/patterns/stats", { headers: { Authorization: `${token}` } });
      if (res.ok) setStats(await res.json());
    } catch { /* silent */ }
  };

  useEffect(() => { fetchItems(); fetchStats(); }, [filterType]);

  const handleOpenAdd = () => {
    setEditing(null); setForm({ ...EMPTY });
    setTriggerInput(""); setAdvantageInput(""); setDisadvantageInput("");
    setOpenForm(true);
  };
  const handleOpenEdit = (item: PatternItem) => {
    setEditing(item); setForm({ ...item });
    setTriggerInput(""); setAdvantageInput(""); setDisadvantageInput("");
    setOpenForm(true);
  };

  const handleSubmit = async () => {
    try {
      const url = editing ? `http://localhost:3000/patterns/${editing._id}` : "http://localhost:3000/patterns";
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
      const res = await fetch(`http://localhost:3000/patterns/${deletingId}`, {
        method: "DELETE", headers: { Authorization: `${token}` },
      });
      if (res.ok) { setIsSuccess(true); setSuccessMsg("Deleted"); fetchItems(); fetchStats(); }
    } catch { /* silent */ }
    setOpenDelete(false);
  };

  const addToList = (field: string, val: string, setter: (v: string) => void) => {
    const t = val.trim();
    if (t) setForm((p: any) => ({ ...p, [field]: [...p[field], t] }));
    setter("");
  };
  const removeFromList = (field: string, idx: number) =>
    setForm((p: any) => ({ ...p, [field]: p[field].filter((_: string, i: number) => i !== idx) }));

  return (
    <Box>
      {/* Header bar */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap", mb: 2 }}>
        <Typography variant="h6" sx={{ color: ACCENT, fontWeight: 700 }}>Patterns</Typography>
        <ToggleButtonGroup
          value={filterType} exclusive size="small"
          onChange={(_, v) => v && setFilterType(v)}
          sx={{
            "& .MuiToggleButton-root": { color: "rgba(255,255,255,0.4)", borderColor: "rgba(255,255,255,0.15)", fontSize: 12, py: 0.4, px: 1.5 },
            "& .Mui-selected": { color: `${ACCENT} !important`, backgroundColor: "rgba(192,132,252,0.12) !important" },
          }}
        >
          <ToggleButton value="all">All</ToggleButton>
          {TYPES.map((t) => <ToggleButton key={t} value={t}>{t}</ToggleButton>)}
        </ToggleButtonGroup>
        <Button
          onClick={handleOpenAdd}
          sx={{ color: ACCENT, border: `1px solid rgba(192,132,252,0.35)`, fontSize: "13px",
            "&:hover": { border: `1px solid ${ACCENT}`, backgroundColor: "rgba(192,132,252,0.08)" } }}
        >
          + Add Pattern
        </Button>
      </Box>

      {/* Stats */}
      {stats && (
        <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap", mb: 3 }}>
          {/* By Type */}
          <Box>
            <Typography sx={{ color: "rgba(255,255,255,0.3)", fontSize: 11, mb: 1, textTransform: "uppercase", letterSpacing: "0.05em" }}>Type</Typography>
            <Box sx={{ display: "flex", gap: 1 }}>
              {Object.entries(stats.byType).map(([k, v]) => <StatCard key={k} label={k} value={v} color={TYPE_COLOR[k]} />)}
            </Box>
          </Box>
          {/* By Origin */}
          <Box>
            <Typography sx={{ color: "rgba(255,255,255,0.3)", fontSize: 11, mb: 1, textTransform: "uppercase", letterSpacing: "0.05em" }}>Origin</Typography>
            <Box sx={{ display: "flex", gap: 1 }}>
              {Object.entries(stats.byOrigin).map(([k, v]) => <StatCard key={k} label={k} value={v} color={ORIGIN_COLOR[k]} />)}
            </Box>
          </Box>
          {/* By Action */}
          <Box>
            <Typography sx={{ color: "rgba(255,255,255,0.3)", fontSize: 11, mb: 1, textTransform: "uppercase", letterSpacing: "0.05em" }}>Action</Typography>
            <Box sx={{ display: "flex", gap: 1 }}>
              {Object.entries(stats.byAction).map(([k, v]) => <StatCard key={k} label={k} value={v} color={ACTION_COLOR[k]} />)}
            </Box>
          </Box>
          {/* By Status */}
          <Box>
            <Typography sx={{ color: "rgba(255,255,255,0.3)", fontSize: 11, mb: 1, textTransform: "uppercase", letterSpacing: "0.05em" }}>Status</Typography>
            <Box sx={{ display: "flex", gap: 1 }}>
              {Object.entries(stats.byStatus).map(([k, v]) => <StatCard key={k} label={k} value={v} color={STATUS_COLOR[k]} />)}
            </Box>
          </Box>
        </Box>
      )}

      {/* Pattern list */}
      {items.length > 0 ? (
        <PatternsCardView
          data={items}
          updateFunction={handleOpenEdit}
          deleteFunction={(id) => {
            setDeletingId(id);
            setOpenDelete(true);
          }}
        />
      ) : (
        <Typography sx={{ color: "rgba(255,255,255,0.4)", mt: 3 }}>
          No patterns logged yet. Click "+ Add Pattern" to start tracking your brain and body patterns.
        </Typography>
      )}

      {/* Add / Edit Dialog */}
      <Dialog open={openForm} onClose={() => setOpenForm(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ backgroundColor: "#0d0835", color: ACCENT, fontWeight: 700 }}>
          {editing ? "Edit Pattern" : "Add Pattern"}
        </DialogTitle>
        <DialogContent sx={{ backgroundColor: "#0d0835" }}>
          <TextField
            label="Title *" value={form.title || ""} fullWidth margin="dense"
            onChange={(e) => setForm((p: any) => ({ ...p, title: e.target.value }))}
            sx={fieldSx} InputLabelProps={{ style: { color: "rgba(255,255,255,0.5)" } }} inputProps={{ style: { color: "white" } }}
          />

          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1, mt: 1 }}>
            {/* Origin toggle */}
            <Box>
              <Typography sx={{ color: "rgba(255,255,255,0.45)", fontSize: 11, mb: 0.5 }}>Origin</Typography>
              <ToggleButtonGroup value={form.origin || "Brain"} exclusive size="small"
                onChange={(_, v) => v && setForm((p: any) => ({ ...p, origin: v }))}
                sx={{ "& .MuiToggleButton-root": { color: "rgba(255,255,255,0.4)", borderColor: "rgba(255,255,255,0.15)", fontSize: 12, flex: 1 },
                  "& .Mui-selected": { color: `${ACCENT} !important`, backgroundColor: "rgba(192,132,252,0.12) !important" } }}
              >
                {ORIGINS.map((o) => <ToggleButton key={o} value={o} sx={{ flex: 1 }}>{o}</ToggleButton>)}
              </ToggleButtonGroup>
            </Box>

            {/* Type */}
            <FormControl size="small" sx={fieldSx}>
              <InputLabel sx={{ color: "rgba(255,255,255,0.5)" }}>Type</InputLabel>
              <Select value={form.type || "Neutral"} label="Type" onChange={(e) => setForm((p: any) => ({ ...p, type: e.target.value }))} sx={selectSx}>
                {TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </Select>
            </FormControl>

            {/* Action */}
            <FormControl size="small" sx={fieldSx}>
              <InputLabel sx={{ color: "rgba(255,255,255,0.5)" }}>Action</InputLabel>
              <Select value={form.action || "Monitor"} label="Action" onChange={(e) => setForm((p: any) => ({ ...p, action: e.target.value }))} sx={selectSx}>
                {ACTIONS.map((a) => <MenuItem key={a} value={a}>{a}</MenuItem>)}
              </Select>
            </FormControl>

            {/* Status */}
            <FormControl size="small" sx={fieldSx}>
              <InputLabel sx={{ color: "rgba(255,255,255,0.5)" }}>Status</InputLabel>
              <Select value={form.status || "Active"} label="Status" onChange={(e) => setForm((p: any) => ({ ...p, status: e.target.value }))} sx={selectSx}>
                {STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </Select>
            </FormControl>
          </Box>

          <TextField
            label="Description" value={form.description || ""} fullWidth margin="dense" multiline rows={2}
            onChange={(e) => setForm((p: any) => ({ ...p, description: e.target.value }))}
            sx={fieldSx} InputLabelProps={{ style: { color: "rgba(255,255,255,0.5)" } }} inputProps={{ style: { color: "white" } }}
          />

          {/* Triggers */}
          {[
            { label: "Trigger", field: "triggers", input: triggerInput, setInput: setTriggerInput, color: "rgba(255,255,255,0.6)" },
            { label: "Advantage", field: "advantages", input: advantageInput, setInput: setAdvantageInput, color: "#4ade80" },
            { label: "Disadvantage", field: "disadvantages", input: disadvantageInput, setInput: setDisadvantageInput, color: "#f87171" },
          ].map(({ label, field, input, setInput, color }) => (
            <Box key={field} sx={{ mt: 1.5 }}>
              <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                <TextField
                  size="small" value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addToList(field, input, setInput); } }}
                  placeholder={`Add ${label.toLowerCase()}, press Enter`}
                  sx={{ ...fieldSx, flex: 1 }} inputProps={{ style: { color: "white" } }}
                />
                <Button size="small" onClick={() => addToList(field, input, setInput)}
                  sx={{ color, border: `1px solid ${color}55`, minWidth: 56 }}>Add</Button>
              </Box>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 0.3, mt: 0.5 }}>
                {(form[field] || []).map((v: string, i: number) => (
                  <Box key={i} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Typography sx={{ color: "rgba(255,255,255,0.7)", fontSize: 13, flex: 1 }}>• {v}</Typography>
                    <Button size="small" onClick={() => removeFromList(field, i)} sx={{ color: "#f87171", minWidth: 0, fontSize: 10 }}>✕</Button>
                  </Box>
                ))}
              </Box>
            </Box>
          ))}
        </DialogContent>
        <DialogActions sx={{ backgroundColor: "#0d0835" }}>
          <Button onClick={() => setOpenForm(false)} sx={{ color: "rgba(255,255,255,0.5)" }}>Cancel</Button>
          <Button onClick={handleSubmit} sx={{ color: ACCENT }}>{editing ? "Update" : "Add"}</Button>
        </DialogActions>
      </Dialog>

      {openDelete && ReactDOM.createPortal(
        <DeleteConfirmation message="Delete this pattern?" onCancel={() => setOpenDelete(false)} onConfirm={handleDelete} />,
        document.getElementById("alert") as HTMLElement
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

export default PatternsPage;
