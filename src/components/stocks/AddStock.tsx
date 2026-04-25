import { FC, useState, useEffect } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Box,
} from "@mui/material";
import { useSelector } from "react-redux";
import moment from "moment";

interface AuthState { token: null | string; }

interface StockItem {
  _id: string; symbol: string; companyName: string; exchange: string;
  quantity: number; buyPrice: number; buyDate: string; sector: string; notes: string;
}

type Props = {
  isOpen: boolean;
  closePopup: () => void;
  onSuccess: (s: boolean, m: string) => void;
  onFailure: (s: boolean, m: string) => void;
  onSaved: () => void;
  existing?: StockItem | null;
};

const fieldSx = {
  "& input": { color: "white" },
  "& textarea": { color: "white" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.2)" },
  "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.6)" },
};

const AddStock: FC<Props> = ({ isOpen, closePopup, onSuccess, onFailure, onSaved, existing }) => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>((s) => s.auth.token);
  const [form, setForm] = useState({
    symbol: "", companyName: "", exchange: "NSE",
    quantity: "", buyPrice: "", buyDate: moment().format("YYYY-MM-DD"),
    sector: "", notes: "",
  });

  useEffect(() => {
    if (existing) {
      setForm({
        symbol: existing.symbol,
        companyName: existing.companyName,
        exchange: existing.exchange,
        quantity: existing.quantity.toString(),
        buyPrice: existing.buyPrice.toString(),
        buyDate: moment(existing.buyDate).format("YYYY-MM-DD"),
        sector: existing.sector,
        notes: existing.notes,
      });
    }
  }, [existing]);

  const handleChange = (e: any) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async () => {
    try {
      const url = existing ? `http://localhost:3000/stocks/${existing._id}` : "http://localhost:3000/stocks";
      const method = existing ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", Authorization: `${token}` },
        body: JSON.stringify({ ...form, quantity: Number(form.quantity), buyPrice: Number(form.buyPrice) }),
      });
      const data = await res.json();
      if (res.ok) { onSuccess(true, existing ? "Stock updated!" : "Stock added!"); onSaved(); closePopup(); }
      else onFailure(true, data.error || "Failed to save stock");
    } catch { onFailure(true, "An error occurred"); }
  };

  return (
    <Dialog open={isOpen} onClose={closePopup} fullWidth maxWidth="sm">
      <DialogTitle sx={{ backgroundColor: "#0d0835", color: "#4ade80", fontWeight: 700 }}>
        {existing ? "Edit Stock" : "Add Stock"}
      </DialogTitle>
      <DialogContent sx={{ backgroundColor: "#0d0835" }}>
        <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1, mt: 1 }}>
          {[
            { label: "Symbol (e.g. RELIANCE)", name: "symbol" },
            { label: "Company Name", name: "companyName" },
            { label: "Exchange", name: "exchange" },
            { label: "Sector", name: "sector" },
            { label: "Quantity", name: "quantity", type: "number" },
            { label: "Buy Price (₹)", name: "buyPrice", type: "number" },
          ].map(({ label, name, type }) => (
            <TextField key={name} label={label} name={name} type={type || "text"}
              value={(form as any)[name]} onChange={handleChange} size="small" sx={fieldSx}
              InputLabelProps={{ style: { color: "rgba(255,255,255,0.6)" } }}
              inputProps={{ style: { color: "white" } }}
            />
          ))}
          <TextField label="Buy Date" name="buyDate" type="date" value={form.buyDate}
            onChange={handleChange} size="small" sx={fieldSx}
            InputLabelProps={{ shrink: true, style: { color: "rgba(255,255,255,0.6)" } }}
            inputProps={{ style: { color: "white" } }}
          />
        </Box>
        <TextField label="Notes" name="notes" value={form.notes} onChange={handleChange}
          fullWidth multiline rows={2} margin="normal" sx={fieldSx}
          InputLabelProps={{ style: { color: "rgba(255,255,255,0.6)" } }}
        />
      </DialogContent>
      <DialogActions sx={{ backgroundColor: "#0d0835" }}>
        <Button onClick={closePopup} sx={{ color: "rgba(255,255,255,0.6)" }}>Cancel</Button>
        <Button onClick={handleSubmit} sx={{ color: "#4ade80" }}>{existing ? "Update" : "Add"}</Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddStock;
