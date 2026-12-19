import { FC, useState, useEffect } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Box, Typography, IconButton, Divider,
  ToggleButton, ToggleButtonGroup,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import { useSelector } from "react-redux";
import moment from "moment";
import { MoneyWithMeEntry, BudgetDoc } from "./BudgetOverview";

interface AuthState { token: null | string; }

type Props = {
  isOpen: boolean;
  closePopup: () => void;
  month: string;
  existingEntries: MoneyWithMeEntry[];
  onSaved: (budget: BudgetDoc) => void;
};

const AED_TO_INR = 25.50;

const fieldSx = {
  "& input": { color: "white" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.2)" },
  "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.5)" },
};

const toggleSx = {
  "& .MuiToggleButton-root": {
    color: "rgba(255,255,255,0.4)",
    borderColor: "rgba(255,255,255,0.2)",
    fontSize: 12,
    py: 0.4,
    px: 1.5,
  },
  "& .Mui-selected": {
    color: "#a78bfa !important",
    backgroundColor: "rgba(167,139,250,0.12) !important",
    borderColor: "rgba(167,139,250,0.4) !important",
  },
};

const toINR = (val: string, isAED: boolean) =>
  val && +val > 0 ? Math.round(+val * (isAED ? AED_TO_INR : 1)) : 0;

const preview = (val: string) => {
  const n = Math.round(+val * AED_TO_INR);
  return n > 0 ? `= ₹${n.toLocaleString("en-IN")}` : "";
};

type Row = { location: string; amount: string; currency: "INR" | "AED"; date: string };

const ManageMoneyWithMe: FC<Props> = ({ isOpen, closePopup, month, existingEntries, onSaved }) => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>((s) => s.auth.token);
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    setRows(
      existingEntries.length > 0
        ? existingEntries.map((e) => ({
            location: e.location,
            amount: e.amount > 0 ? String(e.amount) : "",
            currency: "INR" as const,
            date: moment(e.date).format("YYYY-MM-DD"),
          }))
        : [{ location: "", amount: "", currency: "INR", date: moment().format("YYYY-MM-DD") }]
    );
  }, [isOpen]);

  const addRow = () => setRows((p) => [...p, { location: "", amount: "", currency: "INR", date: moment().format("YYYY-MM-DD") }]);
  const removeRow = (idx: number) => setRows((p) => p.filter((_, i) => i !== idx));
  const updateRow = (idx: number, field: "location" | "amount" | "date", val: string) =>
    setRows((p) => p.map((r, i) => (i === idx ? { ...r, [field]: val } : r)));
  const updateRowCurrency = (idx: number, curr: "INR" | "AED") =>
    setRows((p) => p.map((r, i) => (i === idx ? { ...r, currency: curr } : r)));

  const total = rows.reduce((s, r) => s + toINR(r.amount, r.currency === "AED"), 0);

  const handleSave = async () => {
    setError("");
    const entries = rows
      .filter((r) => r.location.trim())
      .map((r) => ({ location: r.location.trim(), amount: toINR(r.amount, r.currency === "AED"), date: r.date }));
    try {
      const res = await fetch("http://localhost:3000/budgets/money-with-me", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `${token}` },
        body: JSON.stringify({ month, entries }),
      });
      const data = await res.json();
      if (res.ok) {
        onSaved(data);
        closePopup();
      } else {
        setError(data.error || "Failed to save");
      }
    } catch {
      setError("An error occurred");
    }
  };

  return (
    <Dialog open={isOpen} onClose={closePopup} fullWidth maxWidth="sm">
      <DialogTitle sx={{ backgroundColor: "#0d0835", color: "#a78bfa", fontWeight: 700 }}>
        Money With Me — {month}
      </DialogTitle>
      <DialogContent sx={{ backgroundColor: "#0d0835", pt: "16px !important" }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
          <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>Entries</Typography>
          <Button
            size="small"
            startIcon={<AddIcon />}
            onClick={addRow}
            sx={{ color: "#a78bfa", fontSize: 12, "&:hover": { backgroundColor: "rgba(167,139,250,0.08)" } }}
          >
            Add
          </Button>
        </Box>

        <Divider sx={{ borderColor: "rgba(255,255,255,0.08)", mb: 2 }} />

        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {rows.map((row, idx) => (
            <Box key={idx}>
              <Box sx={{ display: "flex", gap: 1, alignItems: "center", mb: 0.6 }}>
                <TextField
                  label="Where it is"
                  value={row.location}
                  onChange={(e) => updateRow(idx, "location", e.target.value)}
                  size="small"
                  sx={{ ...fieldSx, flex: 2 }}
                  InputLabelProps={{ style: { color: "rgba(255,255,255,0.5)" } }}
                  inputProps={{ style: { color: "white" } }}
                />
                <ToggleButtonGroup
                  value={row.currency}
                  exclusive
                  onChange={(_, val) => val && updateRowCurrency(idx, val)}
                  size="small"
                  sx={toggleSx}
                >
                  <ToggleButton value="INR">₹</ToggleButton>
                  <ToggleButton value="AED">AED</ToggleButton>
                </ToggleButtonGroup>
                <TextField
                  label={`Amount (${row.currency})`}
                  type="number"
                  value={row.amount}
                  onChange={(e) => updateRow(idx, "amount", e.target.value)}
                  size="small"
                  sx={{ ...fieldSx, flex: 1 }}
                  InputLabelProps={{ style: { color: "rgba(255,255,255,0.5)" } }}
                  inputProps={{ style: { color: "white" } }}
                />
              </Box>
              <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                <TextField
                  label="Date"
                  type="date"
                  value={row.date}
                  onChange={(e) => updateRow(idx, "date", e.target.value)}
                  size="small"
                  sx={{ ...fieldSx, flex: 1 }}
                  InputLabelProps={{ shrink: true, style: { color: "rgba(255,255,255,0.5)" } }}
                  inputProps={{ style: { color: "white" } }}
                />
                {row.currency === "AED" && row.amount && (
                  <Typography sx={{ color: "#a78bfa", fontSize: 11, flex: 1 }}>
                    {preview(row.amount)}
                  </Typography>
                )}
                <IconButton
                  size="small"
                  onClick={() => removeRow(idx)}
                  sx={{ color: "#f87171", "&:hover": { backgroundColor: "rgba(248,113,113,0.1)" }, ml: "auto" }}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Box>
            </Box>
          ))}
        </Box>

        {total > 0 && (
          <Box sx={{ mt: 2, p: 1.5, backgroundColor: "rgba(167,139,250,0.08)", borderRadius: 1 }}>
            <Typography sx={{ color: "#a78bfa", fontWeight: 700, fontSize: 14 }}>
              Total Money With Me: ₹{total.toLocaleString("en-IN")}
            </Typography>
          </Box>
        )}
        {error && (
          <Typography sx={{ color: "#f87171", fontSize: 13, mt: 1 }}>{error}</Typography>
        )}
      </DialogContent>
      <DialogActions sx={{ backgroundColor: "#0d0835" }}>
        <Button onClick={closePopup} sx={{ color: "rgba(255,255,255,0.5)" }}>Cancel</Button>
        <Button onClick={handleSave} sx={{ color: "#a78bfa", fontWeight: 600 }}>Save</Button>
      </DialogActions>
    </Dialog>
  );
};

export default ManageMoneyWithMe;
