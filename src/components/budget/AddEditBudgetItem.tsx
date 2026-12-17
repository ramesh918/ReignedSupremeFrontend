import { FC, useState, useEffect } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, MenuItem, Box, Typography,
  ToggleButton, ToggleButtonGroup,
} from "@mui/material";
import { useSelector } from "react-redux";
import { BudgetItem, BudgetDoc } from "./BudgetOverview";

interface AuthState { token: null | string; }

type Props = {
  isOpen: boolean;
  closePopup: () => void;
  month: string;
  existingItem: BudgetItem | null;
  defaultCategory: BudgetItem["category"];
  onSaved: (budget: BudgetDoc) => void;
  onSuccess: (s: boolean, m: string) => void;
  onFailure: (s: boolean, m: string) => void;
};

const AED_TO_INR = 25.50;

const CATEGORIES = [
  { value: "bill",      label: "Bill" },
  { value: "loan",      label: "Loan" },
  { value: "invest",    label: "Investment" },
  { value: "hand_loan", label: "Hand Loan" },
  { value: "other",     label: "Other" },
];

const STATUSES = [
  { value: "not_done",    label: "Not Done" },
  { value: "in_progress", label: "In Progress" },
  { value: "done",        label: "Done" },
];

const fieldSx = {
  "& input, & textarea": { color: "white" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.2)" },
  "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.5)" },
  "& .MuiSelect-select": { color: "white" },
  "& .MuiSvgIcon-root": { color: "rgba(255,255,255,0.4)" },
};

const menuPaperSx = { sx: { backgroundColor: "#1a0e6e", color: "white" } };

const toINR = (val: string, isAED: boolean) =>
  val && +val > 0 ? Math.round(+val * (isAED ? AED_TO_INR : 1)) : 0;

const inrPreview = (val: string) => {
  const n = Math.round(+val * AED_TO_INR);
  return n > 0 ? `= ₹${n.toLocaleString("en-IN")}` : "";
};

const AddEditBudgetItem: FC<Props> = ({
  isOpen, closePopup, month, existingItem, defaultCategory, onSaved, onSuccess, onFailure,
}) => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>((s) => s.auth.token);
  const [currency, setCurrency] = useState<"INR" | "AED">("INR");
  const [form, setForm] = useState({
    name: "",
    category: defaultCategory as string,
    expectedAmount: "",
    actualAmount: "",
    status: "not_done",
    remarks: "",
  });

  useEffect(() => {
    setCurrency("INR");
    if (existingItem) {
      setForm({
        name: existingItem.name,
        category: existingItem.category,
        expectedAmount: existingItem.expectedAmount > 0 ? String(existingItem.expectedAmount) : "",
        actualAmount:   existingItem.actualAmount   > 0 ? String(existingItem.actualAmount)   : "",
        status: existingItem.status,
        remarks: existingItem.remarks,
      });
    } else {
      setForm({ name: "", category: defaultCategory, expectedAmount: "", actualAmount: "", status: "not_done", remarks: "" });
    }
  }, [existingItem, defaultCategory, isOpen]);

  const set = (field: string, val: string) => setForm((p) => ({ ...p, [field]: val }));
  const isAED = currency === "AED";

  const handleSave = async () => {
    if (!form.name.trim()) { onFailure(true, "Name is required"); return; }
    const payload = {
      month,
      name:           form.name.trim(),
      category:       form.category,
      expectedAmount: toINR(form.expectedAmount, isAED),
      actualAmount:   toINR(form.actualAmount,   isAED),
      status:         form.status,
      remarks:        form.remarks.trim(),
    };
    try {
      const url = existingItem
        ? `http://localhost:3000/budgets/items/${existingItem._id}`
        : "http://localhost:3000/budgets/items";
      const res = await fetch(url, {
        method: existingItem ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", Authorization: `${token}` },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) {
        onSaved(data);
        onSuccess(true, existingItem ? "Item updated!" : "Item added!");
        closePopup();
      } else {
        onFailure(true, data.error || "Failed to save");
      }
    } catch {
      onFailure(true, "An error occurred");
    }
  };

  const expectedVal = +form.expectedAmount || 0;
  const actualVal = +form.actualAmount || 0;
  const remainingVal = expectedVal - actualVal;

  return (
    <Dialog open={isOpen} onClose={closePopup} fullWidth maxWidth="sm">
      <DialogTitle sx={{ backgroundColor: "#0d0835", color: "#4ade80", fontWeight: 700 }}>
        {existingItem ? "Edit Item" : "Add Item"} — {month}
      </DialogTitle>
      <DialogContent sx={{ backgroundColor: "#0d0835", pt: "16px !important" }}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <TextField
            label="Name"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            fullWidth
            sx={fieldSx}
            InputLabelProps={{ style: { color: "rgba(255,255,255,0.5)" } }}
            inputProps={{ style: { color: "white" } }}
          />
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
            <TextField
              select
              label="Category"
              value={form.category}
              onChange={(e) => set("category", e.target.value)}
              sx={fieldSx}
              InputLabelProps={{ style: { color: "rgba(255,255,255,0.5)" } }}
              SelectProps={{ MenuProps: { PaperProps: menuPaperSx } }}
            >
              {CATEGORIES.map((c) => <MenuItem key={c.value} value={c.value}>{c.label}</MenuItem>)}
            </TextField>
            <TextField
              select
              label="Status"
              value={form.status}
              onChange={(e) => set("status", e.target.value)}
              sx={fieldSx}
              InputLabelProps={{ style: { color: "rgba(255,255,255,0.5)" } }}
              SelectProps={{ MenuProps: { PaperProps: menuPaperSx } }}
            >
              {STATUSES.map((s) => <MenuItem key={s.value} value={s.value}>{s.label}</MenuItem>)}
            </TextField>
          </Box>

          {/* Currency toggle */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>Enter amounts in:</Typography>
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

          {/* Amount fields */}
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 2 }}>
            <Box>
              <TextField
                label={`Expected (${currency})`}
                type="number"
                value={form.expectedAmount}
                onChange={(e) => set("expectedAmount", e.target.value)}
                fullWidth
                sx={fieldSx}
                InputLabelProps={{ style: { color: "rgba(255,255,255,0.5)" } }}
                inputProps={{ style: { color: "white" } }}
              />
              {isAED && form.expectedAmount && (
                <Typography sx={{ color: "#4ade80", fontSize: 11, mt: 0.4, pl: 0.5 }}>
                  {inrPreview(form.expectedAmount)}
                </Typography>
              )}
            </Box>
            <Box>
              <TextField
                label={`Actual (${currency})`}
                type="number"
                value={form.actualAmount}
                onChange={(e) => set("actualAmount", e.target.value)}
                fullWidth
                sx={fieldSx}
                InputLabelProps={{ style: { color: "rgba(255,255,255,0.5)" } }}
                inputProps={{ style: { color: "white" } }}
              />
              {isAED && form.actualAmount && (
                <Typography sx={{ color: "#4ade80", fontSize: 11, mt: 0.4, pl: 0.5 }}>
                  {inrPreview(form.actualAmount)}
                </Typography>
              )}
            </Box>
            <Box>
              <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: 12, mb: 0.5 }}>
                Remaining ({currency})
              </Typography>
              <Box
                sx={{
                  padding: "10px 12px",
                  border: "1px solid rgba(255,255,255,0.2)",
                  borderRadius: "4px",
                  backgroundColor: "rgba(255,255,255,0.05)",
                  color: "#4ade80",
                  fontWeight: 600,
                  fontSize: 14,
                }}
              >
                {remainingVal.toLocaleString("en-IN")}
              </Box>
              {isAED && (expectedVal > 0 || actualVal > 0) && (
                <Typography sx={{ color: "#4ade80", fontSize: 11, mt: 0.4, pl: 0.5 }}>
                  = ₹{Math.round(remainingVal * AED_TO_INR).toLocaleString("en-IN")}
                </Typography>
              )}
            </Box>
          </Box>

          <TextField
            label="Remarks"
            value={form.remarks}
            onChange={(e) => set("remarks", e.target.value)}
            fullWidth
            multiline
            rows={2}
            sx={fieldSx}
            InputLabelProps={{ style: { color: "rgba(255,255,255,0.5)" } }}
            inputProps={{ style: { color: "white" } }}
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ backgroundColor: "#0d0835" }}>
        <Button onClick={closePopup} sx={{ color: "rgba(255,255,255,0.5)" }}>Cancel</Button>
        <Button onClick={handleSave} sx={{ color: "#4ade80", fontWeight: 600 }}>
          {existingItem ? "Update" : "Add"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddEditBudgetItem;
