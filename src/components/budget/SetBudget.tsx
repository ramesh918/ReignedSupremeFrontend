import { FC, useState, useEffect } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Typography, Box, Divider,
} from "@mui/material";
import { useSelector } from "react-redux";

interface AuthState { token: null | string; }

const CATEGORIES = ['Food', 'Transport', 'Entertainment', 'Health', 'Shopping', 'Bills', 'Other'];

type Props = {
  isOpen: boolean;
  closePopup: () => void;
  month: string;
  onSaved: () => void;
  onSuccess: (s: boolean, m: string) => void;
  onFailure: (s: boolean, m: string) => void;
};

const SetBudget: FC<Props> = ({ isOpen, closePopup, month, onSaved, onSuccess, onFailure }) => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>((s) => s.auth.token);
  const [totalLimit, setTotalLimit] = useState("");
  const [categoryLimits, setCategoryLimits] = useState<Record<string, string>>(
    Object.fromEntries(CATEGORIES.map((c) => [c, ""]))
  );

  useEffect(() => {
    const fetchExisting = async () => {
      try {
        const res = await fetch(`http://localhost:3000/budgets?month=${month}`, {
          headers: { Authorization: `${token}` },
        });
        const data = await res.json();
        if (res.ok && data) {
          setTotalLimit(data.totalLimit?.toString() ?? "");
          const limits: Record<string, string> = Object.fromEntries(CATEGORIES.map((c) => [c, ""]));
          if (data.categoryLimits) {
            Object.entries(data.categoryLimits).forEach(([k, v]) => {
              limits[k] = (v as number).toString();
            });
          }
          setCategoryLimits(limits);
        }
      } catch { /* silent */ }
    };
    if (isOpen) fetchExisting();
  }, [isOpen, month]);

  const handleSubmit = async () => {
    try {
      const cleanLimits: Record<string, number> = {};
      CATEGORIES.forEach((c) => {
        if (categoryLimits[c]) cleanLimits[c] = Number(categoryLimits[c]);
      });

      const res = await fetch("http://localhost:3000/budgets", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `${token}` },
        body: JSON.stringify({ month, totalLimit: Number(totalLimit), categoryLimits: cleanLimits }),
      });
      const data = await res.json();
      if (res.ok) {
        onSuccess(true, "Budget saved!");
        onSaved();
        closePopup();
      } else {
        onFailure(true, data.error || "Failed to save budget");
      }
    } catch {
      onFailure(true, "An error occurred");
    }
  };

  const fieldSx = {
    "& input": { color: "white" },
    "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.2)" },
    "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.6)" },
  };

  return (
    <Dialog open={isOpen} onClose={closePopup} fullWidth maxWidth="sm">
      <DialogTitle sx={{ backgroundColor: "#0d0835", color: "#4ade80", fontWeight: 700 }}>
        Set Budget — {month}
      </DialogTitle>
      <DialogContent sx={{ backgroundColor: "#0d0835" }}>
        <TextField
          label="Total Monthly Limit (₹)"
          type="number"
          value={totalLimit}
          onChange={(e) => setTotalLimit(e.target.value)}
          fullWidth margin="normal"
          sx={fieldSx}
          InputLabelProps={{ style: { color: "rgba(255,255,255,0.6)" } }}
          inputProps={{ style: { color: "white" } }}
        />
        <Divider sx={{ borderColor: "rgba(255,255,255,0.1)", my: 2 }} />
        <Typography sx={{ color: "rgba(255,255,255,0.6)", fontSize: 13, mb: 1 }}>
          Per-category limits (optional)
        </Typography>
        <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1 }}>
          {CATEGORIES.map((cat) => (
            <TextField
              key={cat}
              label={`${cat} (₹)`}
              type="number"
              value={categoryLimits[cat]}
              onChange={(e) => setCategoryLimits((p) => ({ ...p, [cat]: e.target.value }))}
              size="small"
              sx={fieldSx}
              InputLabelProps={{ style: { color: "rgba(255,255,255,0.6)" } }}
              inputProps={{ style: { color: "white" } }}
            />
          ))}
        </Box>
      </DialogContent>
      <DialogActions sx={{ backgroundColor: "#0d0835" }}>
        <Button onClick={closePopup} sx={{ color: "rgba(255,255,255,0.6)" }}>Cancel</Button>
        <Button onClick={handleSubmit} sx={{ color: "#4ade80" }}>Save Budget</Button>
      </DialogActions>
    </Dialog>
  );
};

export default SetBudget;
