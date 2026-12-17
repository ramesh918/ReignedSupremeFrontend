import { FC, useState, useEffect } from "react";
import {
  Box, Button, TextField, Typography, Paper, Chip,
} from "@mui/material";
import { useSelector } from "react-redux";
import moment from "moment";

interface AuthState { token: null | string; }

const INTENSITIES = [
  { label: "Severe", emoji: "🔴", color: "#f87171" },
  { label: "High", emoji: "🟠", color: "#f97316" },
  { label: "Moderate", emoji: "🟡", color: "#fbbf24" },
  { label: "Low", emoji: "🟢", color: "#34d399" },
  { label: "Resolved", emoji: "✅", color: "#4ade80" },
];

type Props = {
  date: string;
  onSaved: () => void;
  onSuccess: (s: boolean, m: string) => void;
  onFailure: (s: boolean, m: string) => void;
};

const WriteKantakaSodhana: FC<Props> = ({ date, onSaved, onSuccess, onFailure }) => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>((s) => s.auth.token);
  const [notes, setNotes] = useState("");
  const [intensity, setIntensity] = useState("Moderate");
  const [remedyInput, setRemedyInput] = useState("");
  const [remedies, setRemedies] = useState<string[]>([]);
  const [observationInput, setObservationInput] = useState("");
  const [observations, setObservations] = useState<string[]>([]);

  useEffect(() => {
    const fetch_ = async () => {
      try {
        const res = await fetch(`http://localhost:3000/kantaka-sodhana/${date}`, {
          headers: { Authorization: `${token}` },
        });
        const data = await res.json();
        if (res.ok && data) {
          setNotes(data.notes || "");
          setIntensity(data.intensity || "Moderate");
          setRemedies(data.remedies || []);
          setObservations(data.observations || []);
        }
      } catch { /* silent */ }
    };
    fetch_();
  }, [date]);

  const addTag = (val: string, list: string[], setter: (v: string[]) => void, inputSetter: (v: string) => void) => {
    const trimmed = val.trim();
    if (trimmed && !list.includes(trimmed)) setter([...list, trimmed]);
    inputSetter("");
  };

  const removeTag = (val: string, list: string[], setter: (v: string[]) => void) =>
    setter(list.filter((v) => v !== val));

  const handleSave = async () => {
    try {
      const res = await fetch("http://localhost:3000/kantaka-sodhana", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `${token}` },
        body: JSON.stringify({ date, notes, intensity, remedies, observations }),
      });
      if (res.ok) { onSuccess(true, "Entry saved!"); onSaved(); }
      else { const d = await res.json(); onFailure(true, d.error || "Failed to save"); }
    } catch { onFailure(true, "An error occurred"); }
  };

  const fieldSx = {
    "& textarea, & input": { color: "white" },
    "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.3)" },
  };

  return (
    <Paper sx={{ backgroundColor: "#12094f", p: 3, borderRadius: 2 }}>
      <Typography sx={{ color: "#f59e0b", fontWeight: 700, mb: 2 }}>
        {moment(date).format("dddd, DD MMMM YYYY")}
      </Typography>

      {/* Intensity selector */}
      <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: 12, mb: 1 }}>Intensity Level</Typography>
      <Box sx={{ display: "flex", gap: 1, mb: 2, flexWrap: "wrap" }}>
        {INTENSITIES.map((item) => (
          <Button key={item.label} onClick={() => setIntensity(item.label)}
            sx={{
              border: `1px solid ${intensity === item.label ? item.color : "rgba(255,255,255,0.15)"}`,
              backgroundColor: intensity === item.label ? `${item.color}22` : "transparent",
              color: intensity === item.label ? item.color : "rgba(255,255,255,0.5)",
              fontSize: 13, px: 1.5, minWidth: 0,
            }}>
            {item.emoji} {item.label}
          </Button>
        ))}
      </Box>

      {/* Notes */}
      <TextField
        label="Notes"
        multiline rows={6}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        fullWidth margin="normal"
        placeholder="Record your experiences, challenges, and insights..."
        sx={fieldSx}
        InputLabelProps={{ style: { color: "rgba(255,255,255,0.5)" } }}
      />

      {/* Remedies */}
      <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: 12, mt: 1, mb: 0.5 }}>Remedies</Typography>
      <Box sx={{ display: "flex", gap: 1, mb: 1, alignItems: "center" }}>
        <TextField size="small" value={remedyInput} onChange={(e) => setRemedyInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(remedyInput, remedies, setRemedies, setRemedyInput); } }}
          placeholder="Add remedy, press Enter"
          sx={{ ...fieldSx, flex: 1 }}
          inputProps={{ style: { color: "white" } }}
        />
        <Button size="small" onClick={() => addTag(remedyInput, remedies, setRemedies, setRemedyInput)}
          sx={{ color: "#f59e0b", border: "1px solid rgba(245,158,11,0.35)" }}>Add</Button>
      </Box>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, mb: 2 }}>
        {remedies.map((r) => (
          <Chip key={r} label={r} size="small" onDelete={() => removeTag(r, remedies, setRemedies)}
            sx={{ backgroundColor: "rgba(245,158,11,0.15)", color: "#f59e0b", "& .MuiChip-deleteIcon": { color: "#f59e0b" } }} />
        ))}
      </Box>

      {/* Observations */}
      <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: 12, mb: 0.5 }}>Observations</Typography>
      <Box sx={{ display: "flex", gap: 1, mb: 1, alignItems: "center" }}>
        <TextField size="small" value={observationInput} onChange={(e) => setObservationInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(observationInput, observations, setObservations, setObservationInput); } }}
          placeholder="What did you observe?"
          sx={{ ...fieldSx, flex: 1 }}
          inputProps={{ style: { color: "white" } }}
        />
        <Button size="small" onClick={() => addTag(observationInput, observations, setObservations, setObservationInput)}
          sx={{ color: "#a78bfa", border: "1px solid rgba(167,139,250,0.35)" }}>Add</Button>
      </Box>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, mb: 3 }}>
        {observations.map((o) => (
          <Chip key={o} label={o} size="small" onDelete={() => removeTag(o, observations, setObservations)}
            sx={{ backgroundColor: "rgba(167,139,250,0.15)", color: "#a78bfa", "& .MuiChip-deleteIcon": { color: "#a78bfa" } }} />
        ))}
      </Box>

      <Button onClick={handleSave} fullWidth
        sx={{ backgroundColor: "rgba(245,158,11,0.15)", color: "#f59e0b", border: "1px solid rgba(245,158,11,0.35)", py: 1,
          "&:hover": { backgroundColor: "rgba(245,158,11,0.25)" } }}>
        Save Entry
      </Button>
    </Paper>
  );
};

export default WriteKantakaSodhana;
