import { FC, useState, useEffect } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Box, Typography, IconButton, Divider,
  ToggleButton, ToggleButtonGroup,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import { useSelector } from "react-redux";
import { IncomeSource, BudgetDoc } from "./BudgetOverview";

interface AuthState { token: null | string; }

type Props = {
  isOpen: boolean;
  closePopup: () => void;
  month: string;
  existingSalary: number;
  existingIncome: IncomeSource[];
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

const ManageIncome: FC<Props> = ({ isOpen, closePopup, month, existingSalary, existingIncome, onSaved }) => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>((s) => s.auth.token);
  const [salaryCurrency, setSalaryCurrency] = useState<"INR" | "AED">("AED");
  const [salary, setSalary] = useState("");
  const [sources, setSources] = useState<{ name: string; amount: string; currency: "INR" | "AED" }[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    setSalaryCurrency("AED");
    setSalary(existingSalary > 0 ? String(existingSalary) : "");
    setSources(
      existingIncome.length > 0
        ? existingIncome.map((inc) => ({ name: inc.name, amount: inc.amount > 0 ? String(inc.amount) : "", currency: "INR" as "INR" | "AED" }))
        : [{ name: "", amount: "", currency: "INR" as "INR" | "AED" }]
    );
  }, [isOpen]);

  const addSource = () => setSources((p) => [...p, { name: "", amount: "", currency: "INR" }]);
  const removeSource = (idx: number) => setSources((p) => p.filter((_, i) => i !== idx));
  const updateSource = (idx: number, field: "name" | "amount", val: string) =>
    setSources((p) => p.map((s, i) => (i === idx ? { ...s, [field]: val } : s)));
  const updateSourceCurrency = (idx: number, curr: "INR" | "AED") =>
    setSources((p) => p.map((s, i) => (i === idx ? { ...s, currency: curr } : s)));

  const salaryINR  = toINR(salary, salaryCurrency === "AED");
  const sourcesINR = sources.reduce((s, src) => s + toINR(src.amount, src.currency === "AED"), 0);
  const totalIncome = salaryINR + sourcesINR;

  const handleSave = async () => {
    setError("");
    const income = sources
      .filter((s) => s.name.trim())
      .map((s) => ({ name: s.name.trim(), amount: toINR(s.amount, s.currency === "AED") }));
    try {
      const res = await fetch("http://localhost:3000/budgets/income", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `${token}` },
        body: JSON.stringify({ month, salary: salaryINR, income }),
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
        Manage Income — {month}
      </DialogTitle>
      <DialogContent sx={{ backgroundColor: "#0d0835", pt: "16px !important" }}>

        {/* Salary */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1 }}>
          <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: 13, minWidth: 60 }}>Salary</Typography>
          <ToggleButtonGroup
            value={salaryCurrency}
            exclusive
            onChange={(_, val) => val && setSalaryCurrency(val)}
            size="small"
            sx={toggleSx}
          >
            <ToggleButton value="INR">₹ INR</ToggleButton>
            <ToggleButton value="AED">AED</ToggleButton>
          </ToggleButtonGroup>
          {salaryCurrency === "AED" && (
            <Typography sx={{ color: "rgba(255,255,255,0.3)", fontSize: 12 }}>1 AED = ₹25.50</Typography>
          )}
        </Box>
        <Box sx={{ mb: 2 }}>
          <TextField
            label={`Monthly Salary (${salaryCurrency})`}
            type="number"
            value={salary}
            onChange={(e) => setSalary(e.target.value)}
            fullWidth
            sx={fieldSx}
            InputLabelProps={{ style: { color: "rgba(255,255,255,0.5)" } }}
            inputProps={{ style: { color: "white" } }}
          />
          {salaryCurrency === "AED" && salary && (
            <Typography sx={{ color: "#a78bfa", fontSize: 12, mt: 0.5, pl: 0.5 }}>
              {preview(salary)}
            </Typography>
          )}
        </Box>

        <Divider sx={{ borderColor: "rgba(255,255,255,0.08)", mb: 2 }} />

        {/* Other accounts */}
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
          <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>Other Accounts</Typography>
          <Button
            size="small"
            startIcon={<AddIcon />}
            onClick={addSource}
            sx={{ color: "#a78bfa", fontSize: 12, "&:hover": { backgroundColor: "rgba(167,139,250,0.08)" } }}
          >
            Add
          </Button>
        </Box>

        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
          {sources.map((src, idx) => (
            <Box key={idx}>
              <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                <TextField
                  label="Account / Source"
                  value={src.name}
                  onChange={(e) => updateSource(idx, "name", e.target.value)}
                  size="small"
                  sx={{ ...fieldSx, flex: 2 }}
                  InputLabelProps={{ style: { color: "rgba(255,255,255,0.5)" } }}
                  inputProps={{ style: { color: "white" } }}
                />
                <ToggleButtonGroup
                  value={src.currency}
                  exclusive
                  onChange={(_, val) => val && updateSourceCurrency(idx, val)}
                  size="small"
                  sx={toggleSx}
                >
                  <ToggleButton value="INR">₹</ToggleButton>
                  <ToggleButton value="AED">AED</ToggleButton>
                </ToggleButtonGroup>
                <TextField
                  label={`Amount (${src.currency})`}
                  type="number"
                  value={src.amount}
                  onChange={(e) => updateSource(idx, "amount", e.target.value)}
                  size="small"
                  sx={{ ...fieldSx, flex: 1 }}
                  InputLabelProps={{ style: { color: "rgba(255,255,255,0.5)" } }}
                  inputProps={{ style: { color: "white" } }}
                />
                <IconButton
                  size="small"
                  onClick={() => removeSource(idx)}
                  sx={{ color: "#f87171", "&:hover": { backgroundColor: "rgba(248,113,113,0.1)" } }}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Box>
              {src.currency === "AED" && src.amount && (
                <Typography sx={{ color: "#a78bfa", fontSize: 11, mt: 0.4, pl: 0.5 }}>
                  {preview(src.amount)}
                </Typography>
              )}
            </Box>
          ))}
        </Box>

        {totalIncome > 0 && (
          <Box sx={{ mt: 2, p: 1.5, backgroundColor: "rgba(167,139,250,0.08)", borderRadius: 1 }}>
            <Typography sx={{ color: "#a78bfa", fontWeight: 700, fontSize: 14 }}>
              Total Income: ₹{totalIncome.toLocaleString("en-IN")}
            </Typography>
          </Box>
        )}
        {error && (
          <Typography sx={{ color: "#f87171", fontSize: 13, mt: 1 }}>{error}</Typography>
        )}
      </DialogContent>
      <DialogActions sx={{ backgroundColor: "#0d0835" }}>
        <Button onClick={closePopup} sx={{ color: "rgba(255,255,255,0.5)" }}>Cancel</Button>
        <Button onClick={handleSave} sx={{ color: "#a78bfa", fontWeight: 600 }}>Save Income</Button>
      </DialogActions>
    </Dialog>
  );
};

export default ManageIncome;
