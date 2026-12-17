import { FC, useState, useEffect } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, FormControl, InputLabel, Select, MenuItem,
  Box, Typography, ToggleButton, ToggleButtonGroup,
} from "@mui/material";
import { useSelector } from "react-redux";
import moment from "moment";

interface AuthState { token: null | string; }

type Props = {
  isOpen: boolean;
  closePopup: () => void;
  onSuccess: (status: boolean, message: string) => void;
  onFailure: (status: boolean, message: string) => void;
  onSaved: () => void;
  existing?: {
    _id: string; amount: number; category: string; description: string; date: string;
  } | null;
};

const CATEGORIES = ['Food', 'Transport', 'Entertainment', 'Health', 'Shopping', 'Bills', 'Other'];
const AED_TO_INR = 25.50;

const toINR = (val: string, isAED: boolean) =>
  val && +val > 0 ? Math.round(+val * (isAED ? AED_TO_INR : 1)) : 0;

const inrPreview = (val: string) => {
  const n = Math.round(+val * AED_TO_INR);
  return n > 0 ? `= ₹${n.toLocaleString("en-IN")}` : "";
};

const fieldSx = {
  "& input": { color: "white" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.2)" },
  "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.6)" },
};

const AddExpense: FC<Props> = ({ isOpen, closePopup, onSuccess, onFailure, onSaved, existing }) => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>((s) => s.auth.token);
  const [currency, setCurrency] = useState<"INR" | "AED">("INR");
  const [form, setForm] = useState({
    amount: existing?.amount?.toString() ?? "",
    category: existing?.category ?? "Food",
    description: existing?.description ?? "",
    date: existing ? moment(existing.date).format("YYYY-MM-DD") : moment().format("YYYY-MM-DD"),
  });

  useEffect(() => {
    setCurrency("INR");
    setForm({
      amount: existing?.amount?.toString() ?? "",
      category: existing?.category ?? "Food",
      description: existing?.description ?? "",
      date: existing ? moment(existing.date).format("YYYY-MM-DD") : moment().format("YYYY-MM-DD"),
    });
  }, [existing, isOpen]);

  const handleChange = (e: any) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const isAED = currency === "AED";

  const handleSubmit = async () => {
    const amount = toINR(form.amount, isAED);
    if (!amount || amount <= 0) { onFailure(true, "Enter a valid amount"); return; }
    try {
      const url = existing
        ? `http://localhost:3000/expenses/${existing._id}`
        : "http://localhost:3000/expenses";
      const response = await fetch(url, {
        method: existing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", Authorization: `${token}` },
        body: JSON.stringify({ ...form, amount }),
      });
      const data = await response.json();
      if (response.ok) {
        onSuccess(true, existing ? "Expense updated!" : "Expense added!");
        onSaved();
        closePopup();
      } else {
        onFailure(true, data.error || "Failed to save expense");
      }
    } catch {
      onFailure(true, "An error occurred");
    }
  };

  return (
    <Dialog open={isOpen} onClose={closePopup} fullWidth maxWidth="xs">
      <DialogTitle sx={{ backgroundColor: "#0d0835", color: "#4ade80", fontWeight: 700 }}>
        {existing ? "Edit Expense" : "Add Expense"}
      </DialogTitle>
      <DialogContent sx={{ backgroundColor: "#0d0835" }}>

        {/* Currency toggle */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mt: 1, mb: 0.5 }}>
          <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>Currency:</Typography>
          <ToggleButtonGroup
            value={currency}
            exclusive
            onChange={(_, val) => val && setCurrency(val)}
            size="small"
            sx={{
              "& .MuiToggleButton-root": {
                color: "rgba(255,255,255,0.4)",
                borderColor: "rgba(255,255,255,0.2)",
                fontSize: 12,
                py: 0.4,
                px: 1.5,
              },
              "& .Mui-selected": {
                color: "#4ade80 !important",
                backgroundColor: "rgba(74,222,128,0.12) !important",
                borderColor: "rgba(74,222,128,0.4) !important",
              },
            }}
          >
            <ToggleButton value="INR">₹ INR</ToggleButton>
            <ToggleButton value="AED">AED</ToggleButton>
          </ToggleButtonGroup>
          {isAED && (
            <Typography sx={{ color: "rgba(255,255,255,0.3)", fontSize: 12 }}>
              1 AED = ₹25.50
            </Typography>
          )}
        </Box>

        {/* Amount */}
        <Box sx={{ mt: 1 }}>
          <TextField
            label={`Amount (${currency})`}
            name="amount"
            type="number"
            value={form.amount}
            onChange={handleChange}
            fullWidth
            margin="normal"
            InputLabelProps={{ style: { color: "rgba(255,255,255,0.6)" } }}
            inputProps={{ style: { color: "white" } }}
            sx={fieldSx}
          />
          {isAED && form.amount && +form.amount > 0 && (
            <Typography sx={{ color: "#4ade80", fontSize: 12, mt: -0.5, mb: 0.5, pl: 0.5 }}>
              {inrPreview(form.amount)}
            </Typography>
          )}
        </Box>

        <FormControl fullWidth margin="normal">
          <InputLabel sx={{ color: "rgba(255,255,255,0.6)" }}>Category</InputLabel>
          <Select
            name="category"
            value={form.category}
            onChange={handleChange}
            label="Category"
            sx={{
              color: "white",
              "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.2)" },
              "& .MuiSvgIcon-root": { color: "white" },
            }}
            MenuProps={{ PaperProps: { sx: { backgroundColor: "#1a0e6e", color: "white" } } }}
          >
            {CATEGORIES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
          </Select>
        </FormControl>

        <TextField
          label="Description"
          name="description"
          value={form.description}
          onChange={handleChange}
          fullWidth margin="normal"
          InputLabelProps={{ style: { color: "rgba(255,255,255,0.6)" } }}
          inputProps={{ style: { color: "white" } }}
          sx={fieldSx}
        />
        <TextField
          label="Date"
          name="date"
          type="date"
          value={form.date}
          onChange={handleChange}
          fullWidth margin="normal"
          InputLabelProps={{ shrink: true, style: { color: "rgba(255,255,255,0.6)" } }}
          inputProps={{ style: { color: "white" } }}
          sx={fieldSx}
        />
      </DialogContent>
      <DialogActions sx={{ backgroundColor: "#0d0835" }}>
        <Button onClick={closePopup} sx={{ color: "rgba(255,255,255,0.6)" }}>Cancel</Button>
        <Button
          onClick={handleSubmit}
          sx={{
            color: "#4ade80", fontWeight: 600,
            border: "1px solid rgba(74,222,128,0.4)",
            px: 2.5,
            "&:hover": { backgroundColor: "rgba(74,222,128,0.08)", border: "1px solid #4ade80" },
          }}
        >
          {existing ? "Update" : "Add"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddExpense;
