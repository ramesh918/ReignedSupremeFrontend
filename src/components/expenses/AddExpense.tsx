import { FC, useState } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, FormControl, InputLabel, Select, MenuItem,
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

const AddExpense: FC<Props> = ({ isOpen, closePopup, onSuccess, onFailure, onSaved, existing }) => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>((s) => s.auth.token);

  const [form, setForm] = useState({
    amount: existing?.amount?.toString() ?? "",
    category: existing?.category ?? "Food",
    description: existing?.description ?? "",
    date: existing ? moment(existing.date).format("YYYY-MM-DD") : moment().format("YYYY-MM-DD"),
  });

  const handleChange = (e: any) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async () => {
    try {
      const url = existing
        ? `http://localhost:3000/expenses/${existing._id}`
        : "http://localhost:3000/expenses";
      const method = existing ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", Authorization: `${token}` },
        body: JSON.stringify({ ...form, amount: Number(form.amount) }),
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
      <DialogTitle sx={{ backgroundColor: "#0d0835", color: "white" }}>
        {existing ? "Edit Expense" : "Add Expense"}
      </DialogTitle>
      <DialogContent sx={{ backgroundColor: "#0d0835" }}>
        <TextField
          label="Amount (₹)"
          name="amount"
          type="number"
          value={form.amount}
          onChange={handleChange}
          fullWidth margin="normal"
          InputLabelProps={{ style: { color: "rgba(255,255,255,0.6)" } }}
          inputProps={{ style: { color: "white" } }}
          sx={{ "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.2)" } }}
        />
        <FormControl fullWidth margin="normal">
          <InputLabel sx={{ color: "rgba(255,255,255,0.6)" }}>Category</InputLabel>
          <Select
            name="category"
            value={form.category}
            onChange={handleChange}
            label="Category"
            sx={{ color: "white", "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.2)" }, "& .MuiSvgIcon-root": { color: "white" } }}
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
          sx={{ "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.2)" } }}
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
          sx={{ "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.2)" } }}
        />
      </DialogContent>
      <DialogActions sx={{ backgroundColor: "#0d0835" }}>
        <Button onClick={closePopup} sx={{ color: "rgba(255,255,255,0.6)" }}>Cancel</Button>
        <Button onClick={handleSubmit} sx={{ color: "#4ade80" }}>
          {existing ? "Update" : "Add"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddExpense;
