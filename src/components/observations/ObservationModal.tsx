import { FC, useState, useEffect } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Box, Typography, ToggleButton, ToggleButtonGroup,
} from "@mui/material";
import { useSelector } from "react-redux";
import { ObservationType, ObservationCategory, CATEGORY_CONFIG } from "./ListObservation";

interface AuthState { token: null | string; }

type Props = {
  isOpen: boolean;
  closePopup: () => void;
  existingObs: ObservationType | null;
  defaultCategory: ObservationCategory;
  onSaved: (obs: ObservationType) => void;
  onSuccess: (msg: string) => void;
  onFailure: (msg: string) => void;
};

const ObservationModal: FC<Props> = ({
  isOpen, closePopup, existingObs, defaultCategory, onSaved, onSuccess, onFailure,
}) => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>((s) => s.auth.token);
  const [text, setText] = useState("");
  const [category, setCategory] = useState<ObservationCategory>(defaultCategory);

  useEffect(() => {
    setText(existingObs?.observation ?? "");
    setCategory(existingObs?.category ?? defaultCategory);
  }, [existingObs, defaultCategory, isOpen]);

  const handleSave = async () => {
    if (!text.trim()) { onFailure("Observation text is required"); return; }
    try {
      const url = existingObs
        ? `http://localhost:3000/observation/${existingObs._id}`
        : "http://localhost:3000/observation";
      const res = await fetch(url, {
        method: existingObs ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", Authorization: `${token}` },
        body: JSON.stringify({ observation: text.trim(), category }),
      });
      const data = await res.json();
      if (res.ok) {
        onSaved(data);
        onSuccess(existingObs ? "Observation updated!" : "Observation added!");
        closePopup();
      } else {
        onFailure(data.error || "Failed to save");
      }
    } catch {
      onFailure("An error occurred");
    }
  };

  const activeColor = CATEGORY_CONFIG.find((c) => c.key === category)?.color ?? "#4ade80";

  return (
    <Dialog open={isOpen} onClose={closePopup} fullWidth maxWidth="sm">
      <DialogTitle sx={{ backgroundColor: "#0d0835", color: activeColor, fontWeight: 700 }}>
        {existingObs ? "Edit Observation" : "Add Observation"}
      </DialogTitle>
      <DialogContent sx={{ backgroundColor: "#0d0835", pt: "20px !important" }}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
          {/* Category picker */}
          <Box>
            <Typography sx={{ color: "rgba(255,255,255,0.45)", fontSize: 12, mb: 1 }}>Category</Typography>
            <ToggleButtonGroup
              value={category}
              exclusive
              onChange={(_, val) => val && setCategory(val)}
              size="small"
              sx={{
                flexWrap: "wrap",
                gap: 0.5,
                "& .MuiToggleButtonGroup-grouped": {
                  border: "1px solid rgba(255,255,255,0.15) !important",
                  borderRadius: "6px !important",
                  mr: "4px !important",
                  mb: "4px !important",
                },
              }}
            >
              {CATEGORY_CONFIG.map((c) => (
                <ToggleButton
                  key={c.key}
                  value={c.key}
                  sx={{
                    color: "rgba(255,255,255,0.4)",
                    fontSize: 12,
                    py: 0.6,
                    px: 1.5,
                    "&.Mui-selected": {
                      color: `${c.color} !important`,
                      backgroundColor: `${c.color}18 !important`,
                      borderColor: `${c.color}55 !important`,
                    },
                  }}
                >
                  {c.emoji} {c.label}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Box>

          {/* Observation text */}
          <TextField
            label="Observation"
            value={text}
            onChange={(e) => setText(e.target.value)}
            fullWidth
            multiline
            rows={4}
            placeholder="Write your observation here…"
            InputLabelProps={{ style: { color: "rgba(255,255,255,0.5)" } }}
            sx={{
              "& textarea": { color: "white" },
              "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.2)" },
              "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.5)" },
              "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.35)" },
              "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: activeColor },
            }}
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ backgroundColor: "#0d0835", px: 3, pb: 2 }}>
        <Button onClick={closePopup} sx={{ color: "rgba(255,255,255,0.5)" }}>Cancel</Button>
        <Button
          onClick={handleSave}
          sx={{
            color: activeColor,
            fontWeight: 600,
            border: `1px solid ${activeColor}40`,
            px: 2.5,
            "&:hover": { backgroundColor: `${activeColor}12`, border: `1px solid ${activeColor}` },
          }}
        >
          {existingObs ? "Update" : "Add"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ObservationModal;
