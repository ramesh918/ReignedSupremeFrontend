import { FC, useState, useEffect } from "react";
import {
  Box, Button, TextField, Typography, Paper, Chip,
} from "@mui/material";
import { useSelector } from "react-redux";
import moment from "moment";

interface AuthState { token: null | string; }

const MOODS = [
  { label: "Great", emoji: "🚀", color: "#4ade80" },
  { label: "Good", emoji: "😊", color: "#34d399" },
  { label: "Neutral", emoji: "😐", color: "#fbbf24" },
  { label: "Bad", emoji: "😔", color: "#f97316" },
  { label: "Terrible", emoji: "😞", color: "#f87171" },
];

type Props = {
  date: string;
  onSaved: () => void;
  onSuccess: (s: boolean, m: string) => void;
  onFailure: (s: boolean, m: string) => void;
};

const WriteJournal: FC<Props> = ({ date, onSaved, onSuccess, onFailure }) => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>((s) => s.auth.token);
  const [content, setContent] = useState("");
  const [mood, setMood] = useState("Neutral");
  const [highlightInput, setHighlightInput] = useState("");
  const [highlights, setHighlights] = useState<string[]>([]);
  const [gratitudeInput, setGratitudeInput] = useState("");
  const [gratitude, setGratitude] = useState<string[]>([]);

  useEffect(() => {
    const fetch_ = async () => {
      try {
        const res = await fetch(`http://localhost:3000/journal/${date}`, {
          headers: { Authorization: `${token}` },
        });
        const data = await res.json();
        if (res.ok && data) {
          setContent(data.content || "");
          setMood(data.mood || "Neutral");
          setHighlights(data.highlights || []);
          setGratitude(data.gratitude || []);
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
      const res = await fetch("http://localhost:3000/journal", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `${token}` },
        body: JSON.stringify({ date, content, mood, highlights, gratitude }),
      });
      if (res.ok) { onSuccess(true, "Journal saved!"); onSaved(); }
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
      <Typography sx={{ color: "#4ade80", fontWeight: 700, mb: 2 }}>
        {moment(date).format("dddd, DD MMMM YYYY")}
      </Typography>

      {/* Mood selector */}
      <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: 12, mb: 1 }}>How are you feeling?</Typography>
      <Box sx={{ display: "flex", gap: 1, mb: 2, flexWrap: "wrap" }}>
        {MOODS.map((m) => (
          <Button key={m.label} onClick={() => setMood(m.label)}
            sx={{
              border: `1px solid ${mood === m.label ? m.color : "rgba(255,255,255,0.15)"}`,
              backgroundColor: mood === m.label ? `${m.color}22` : "transparent",
              color: mood === m.label ? m.color : "rgba(255,255,255,0.5)",
              fontSize: 13, px: 1.5, minWidth: 0,
            }}>
            {m.emoji} {m.label}
          </Button>
        ))}
      </Box>

      {/* Main content */}
      <TextField
        label="Journal Entry"
        multiline rows={6}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        fullWidth margin="normal"
        placeholder="Write about your day, progress, thoughts..."
        sx={fieldSx}
        InputLabelProps={{ style: { color: "rgba(255,255,255,0.5)" } }}
      />

      {/* Highlights */}
      <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: 12, mt: 1, mb: 0.5 }}>Highlights</Typography>
      <Box sx={{ display: "flex", gap: 1, mb: 1, alignItems: "center" }}>
        <TextField size="small" value={highlightInput} onChange={(e) => setHighlightInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(highlightInput, highlights, setHighlights, setHighlightInput); } }}
          placeholder="Add highlight, press Enter"
          sx={{ ...fieldSx, flex: 1 }}
          inputProps={{ style: { color: "white" } }}
        />
        <Button size="small" onClick={() => addTag(highlightInput, highlights, setHighlights, setHighlightInput)}
          sx={{ color: "#4ade80", border: "1px solid rgba(74,222,128,0.35)" }}>Add</Button>
      </Box>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, mb: 2 }}>
        {highlights.map((h) => (
          <Chip key={h} label={h} size="small" onDelete={() => removeTag(h, highlights, setHighlights)}
            sx={{ backgroundColor: "rgba(74,222,128,0.15)", color: "#4ade80", "& .MuiChip-deleteIcon": { color: "#4ade80" } }} />
        ))}
      </Box>

      {/* Gratitude */}
      <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: 12, mb: 0.5 }}>Gratitude</Typography>
      <Box sx={{ display: "flex", gap: 1, mb: 1, alignItems: "center" }}>
        <TextField size="small" value={gratitudeInput} onChange={(e) => setGratitudeInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(gratitudeInput, gratitude, setGratitude, setGratitudeInput); } }}
          placeholder="What are you grateful for?"
          sx={{ ...fieldSx, flex: 1 }}
          inputProps={{ style: { color: "white" } }}
        />
        <Button size="small" onClick={() => addTag(gratitudeInput, gratitude, setGratitude, setGratitudeInput)}
          sx={{ color: "#a78bfa", border: "1px solid rgba(167,139,250,0.35)" }}>Add</Button>
      </Box>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, mb: 3 }}>
        {gratitude.map((g) => (
          <Chip key={g} label={g} size="small" onDelete={() => removeTag(g, gratitude, setGratitude)}
            sx={{ backgroundColor: "rgba(167,139,250,0.15)", color: "#a78bfa", "& .MuiChip-deleteIcon": { color: "#a78bfa" } }} />
        ))}
      </Box>

      <Button onClick={handleSave} fullWidth
        sx={{ backgroundColor: "rgba(74,222,128,0.15)", color: "#4ade80", border: "1px solid rgba(74,222,128,0.35)", py: 1,
          "&:hover": { backgroundColor: "rgba(74,222,128,0.25)" } }}>
        Save Journal
      </Button>
    </Paper>
  );
};

export default WriteJournal;
