import { useEffect, useState } from "react";
import ReactDOM from "react-dom";
import {
  Box, Button, Typography, Paper, Chip, TextField,
  Table, TableBody, TableCell, TableHead, TableRow, TableContainer,
  IconButton, Tooltip, LinearProgress,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DownloadIcon from "@mui/icons-material/Download";
import { useSelector } from "react-redux";
import moment from "moment";
import AddEditBudgetItem from "./AddEditBudgetItem";
import ManageIncome from "./ManageIncome";
import ManageMoneyWithMe from "./ManageMoneyWithMe";
import DeleteConfirmation from "../alerts/DeleteConfirmation";
import SuccessModel from "../alerts/Success";
import FailureModel from "../alerts/Failure";

interface AuthState { token: null | string; }

export interface BudgetItem {
  _id: string;
  name: string;
  category: "bill" | "loan" | "invest" | "hand_loan" | "other";
  expectedAmount: number;
  actualAmount: number;
  status: "done" | "not_done" | "in_progress";
  remarks: string;
  remainingAmount?: number;
}

export interface IncomeSource {
  _id?: string;
  name: string;
  amount: number;
}

export interface MoneyWithMeEntry {
  _id?: string;
  location: string;
  amount: number;
  date: string;
}

export interface BudgetDoc {
  _id?: string;
  month: string;
  salary: number;
  items: BudgetItem[];
  income: IncomeSource[];
  moneyWithMe: MoneyWithMeEntry[];
}

const CATEGORY_CONFIG = [
  { key: "bill"      as const, label: "Bills",        color: "#60a5fa" },
  { key: "loan"      as const, label: "Loans",         color: "#f87171" },
  { key: "invest"    as const, label: "Investments",   color: "#4ade80" },
  { key: "hand_loan" as const, label: "Hand Loans",    color: "#fbbf24" },
  { key: "other"     as const, label: "Other",         color: "#a78bfa" },
];

const STATUS_CONFIG = {
  done:        { label: "Done",        color: "#4ade80", bg: "rgba(74,222,128,0.15)",  border: "rgba(74,222,128,0.4)"  },
  in_progress: { label: "In Progress", color: "#fbbf24", bg: "rgba(251,191,36,0.15)", border: "rgba(251,191,36,0.4)" },
  not_done:    { label: "Not Done",    color: "#f87171", bg: "rgba(248,113,113,0.15)", border: "rgba(248,113,113,0.4)" },
};

const STATUS_CYCLE: Record<BudgetItem["status"], BudgetItem["status"]> = {
  not_done: "in_progress",
  in_progress: "done",
  done: "not_done",
};

const fmt = (n: number) => (n < 0 ? `-₹${Math.abs(n).toLocaleString("en-IN")}` : `₹${n.toLocaleString("en-IN")}`);

const cellSx = {
  color: "rgba(255,255,255,0.85)",
  borderBottom: "1px solid rgba(255,255,255,0.05)",
  py: 0.8,
  px: 1.5,
  fontSize: 13,
};
const headSx = {
  color: "rgba(255,255,255,0.35)",
  borderBottom: "1px solid rgba(255,255,255,0.08)",
  py: 0.7,
  px: 1.5,
  fontSize: 11,
  fontWeight: 600,
  textTransform: "uppercase" as const,
  letterSpacing: "0.05em",
};

const BudgetOverview = () => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>((s) => s.auth.token);
  const [month, setMonth] = useState(moment().format("YYYY-MM"));
  const [budget, setBudget] = useState<BudgetDoc | null>(null);
  const [openAddEdit, setOpenAddEdit] = useState(false);
  const [editingItem, setEditingItem] = useState<BudgetItem | null>(null);
  const [editingCategory, setEditingCategory] = useState<BudgetItem["category"]>("bill");
  const [openIncome, setOpenIncome] = useState(false);
  const [openMoneyWithMe, setOpenMoneyWithMe] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [deletingItemId, setDeletingItemId] = useState("");
  const [openCopyConfirm, setOpenCopyConfirm] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [isFailure, setIsFailure] = useState(false);
  const [failureMsg, setFailureMsg] = useState("");

  const fetchBudget = async () => {
    try {
      const res = await fetch(`http://localhost:3000/budgets?month=${month}`, {
        headers: { Authorization: `${token}` },
      });
      if (res.ok) setBudget(await res.json());
    } catch { /* silent */ }
  };

  useEffect(() => { fetchBudget(); }, [month]);

  const handleQuickStatus = async (item: BudgetItem) => {
    const nextStatus = STATUS_CYCLE[item.status];
    try {
      const res = await fetch(`http://localhost:3000/budgets/items/${item._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `${token}` },
        body: JSON.stringify({
          month, name: item.name, category: item.category,
          expectedAmount: item.expectedAmount, actualAmount: item.actualAmount,
          status: nextStatus, remarks: item.remarks,
        }),
      });
      if (res.ok) setBudget(await res.json());
    } catch { /* silent */ }
  };

  const handleDeleteItem = async () => {
    try {
      const res = await fetch(`http://localhost:3000/budgets/items/${deletingItemId}?month=${month}`, {
        method: "DELETE",
        headers: { Authorization: `${token}` },
      });
      if (res.ok) {
        setBudget(await res.json());
        setIsSuccess(true); setSuccessMsg("Item deleted");
      } else {
        setIsFailure(true); setFailureMsg("Failed to delete item");
      }
    } catch {
      setIsFailure(true); setFailureMsg("An error occurred");
    }
    setOpenDelete(false);
  };

  const handleExport = async () => {
    try {
      const res = await fetch(`http://localhost:3000/budgets/export?month=${month}`, {
        headers: { Authorization: `${token}` },
      });
      if (!res.ok) {
        setIsFailure(true); setFailureMsg("Failed to export budget");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `budget-${month}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setIsFailure(true); setFailureMsg("An error occurred while exporting");
    }
  };

  const handleCopyFrom = async () => {
    const prevMonth = moment(month, "YYYY-MM").subtract(1, "month").format("YYYY-MM");
    try {
      const res = await fetch("http://localhost:3000/budgets/copy-from", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `${token}` },
        body: JSON.stringify({ fromMonth: prevMonth, toMonth: month }),
      });
      const data = await res.json();
      if (res.ok) {
        setBudget(data);
        setIsSuccess(true); setSuccessMsg(`Copied items from ${prevMonth}`);
      } else {
        setIsFailure(true); setFailureMsg(data.error || "Failed to copy");
      }
    } catch {
      setIsFailure(true); setFailureMsg("An error occurred");
    }
    setOpenCopyConfirm(false);
  };

  const items = budget?.items ?? [];
  const totalExpected    = items.reduce((s, i) => s + i.expectedAmount, 0);
  const totalActual      = items.reduce((s, i) => s + i.actualAmount, 0);
  const totalIncome      = (budget?.salary ?? 0) + (budget?.income ?? []).reduce((s, i) => s + i.amount, 0);
  const remaining        = totalIncome - totalActual;
  const expectedRemaining = totalIncome - totalExpected;
  const paidPct       = totalExpected > 0 ? Math.min((totalActual / totalExpected) * 100, 100) : 0;
  const doneCount     = items.filter((i) => i.status === "done").length;
  const prevMonth     = moment(month, "YYYY-MM").subtract(1, "month").format("YYYY-MM");
  const moneyWithMe   = budget?.moneyWithMe ?? [];
  const totalMoneyWithMe = moneyWithMe.reduce((s, e) => s + e.amount, 0);

  return (
    <Box>
      {/* ── Header ── */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap", mb: 3 }}>
        <Typography variant="h6" sx={{ color: "#4ade80", fontWeight: 700 }}>Budget</Typography>
        <TextField
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          size="small"
          InputLabelProps={{ shrink: true }}
          sx={{
            "& input": { color: "white" },
            "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.2)" },
          }}
        />
        <Tooltip title={`Load items from ${prevMonth} into this month`}>
          <Button
            startIcon={<ContentCopyIcon />}
            onClick={() => setOpenCopyConfirm(true)}
            sx={{
              color: "rgba(255,255,255,0.6)", border: "1px solid rgba(255,255,255,0.15)", fontSize: "13px",
              "&:hover": { border: "1px solid rgba(255,255,255,0.35)", backgroundColor: "rgba(255,255,255,0.05)" },
            }}
          >
            Copy from {prevMonth}
          </Button>
        </Tooltip>
        <Button
          startIcon={<DownloadIcon />}
          onClick={handleExport}
          sx={{
            color: "rgba(255,255,255,0.6)", border: "1px solid rgba(255,255,255,0.15)", fontSize: "13px",
            "&:hover": { border: "1px solid rgba(255,255,255,0.35)", backgroundColor: "rgba(255,255,255,0.05)" },
          }}
        >
          Download Excel
        </Button>
      </Box>

      {/* ── Summary Card ── */}
      <Paper sx={{ backgroundColor: "#12094f", p: 2.5, mb: 2.5, borderRadius: 2 }}>
        <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", mb: 1.5 }}>
          Monthly Overview — {month}
        </Typography>
        <Box sx={{ display: "flex", gap: 4, flexWrap: "wrap", mb: 2 }}>
          {[
            { label: "Expected",  value: totalExpected, color: "#60a5fa" },
            { label: "Paid",      value: totalActual,   color: totalActual > totalExpected && totalExpected > 0 ? "#f87171" : "#4ade80" },
            { label: "Income",    value: totalIncome,   color: "#a78bfa" },
            { label: "Remaining", value: remaining,     color: remaining < 0 ? "#f87171" : "#34d399" },
          ].map(({ label, value, color }) => (
            <Box key={label}>
              <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 11 }}>{label}</Typography>
              <Typography sx={{ color, fontWeight: 700, fontSize: 20 }}>
                ₹{value.toLocaleString("en-IN")}
              </Typography>
            </Box>
          ))}
          <Box>
            <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 11 }}>Done / Total</Typography>
            <Typography sx={{ color: "white", fontWeight: 700, fontSize: 20 }}>
              {doneCount} / {items.length}
            </Typography>
          </Box>
        </Box>
        {totalExpected > 0 && (
          <>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
              <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 11 }}>Paid of Expected</Typography>
              <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 11 }}>{paidPct.toFixed(1)}%</Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={paidPct}
              sx={{
                height: 6, borderRadius: 3,
                backgroundColor: "rgba(255,255,255,0.08)",
                "& .MuiLinearProgress-bar": {
                  backgroundColor: paidPct >= 80 ? "#4ade80" : paidPct >= 40 ? "#fbbf24" : "#f87171",
                  borderRadius: 3,
                },
              }}
            />
          </>
        )}
      </Paper>

      {/* ── Income Section ── */}
      <Paper sx={{ backgroundColor: "#12094f", p: 2, mb: 2.5, borderRadius: 2 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5 }}>
          <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Income
          </Typography>
          <Button
            size="small"
            onClick={() => setOpenIncome(true)}
            sx={{ color: "#a78bfa", fontSize: 12, minWidth: 0, "&:hover": { backgroundColor: "rgba(167,139,250,0.08)" } }}
          >
            Edit
          </Button>
        </Box>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
          {(budget?.salary ?? 0) > 0 && (
            <Box>
              <Typography sx={{ color: "rgba(255,255,255,0.35)", fontSize: 11 }}>Salary</Typography>
              <Typography sx={{ color: "#a78bfa", fontWeight: 600, fontSize: 15 }}>
                ₹{budget!.salary.toLocaleString("en-IN")}
              </Typography>
            </Box>
          )}
          {(budget?.income ?? []).map((inc) => (
            <Box key={inc._id ?? inc.name}>
              <Typography sx={{ color: "rgba(255,255,255,0.35)", fontSize: 11 }}>{inc.name}</Typography>
              <Typography sx={{ color: "rgba(255,255,255,0.85)", fontWeight: 600, fontSize: 15 }}>
                {inc.amount > 0 ? `₹${inc.amount.toLocaleString("en-IN")}` : "—"}
              </Typography>
            </Box>
          ))}
          {(budget?.income ?? []).length === 0 && (budget?.salary ?? 0) === 0 && (
            <Typography sx={{ color: "rgba(255,255,255,0.25)", fontSize: 13 }}>
              No income set. Click Edit to add.
            </Typography>
          )}
        </Box>
        {totalIncome > 0 && (
          <Box sx={{ mt: 1.5, pt: 1.5, borderTop: "1px solid rgba(255,255,255,0.06)", display: "flex", gap: 4, flexWrap: "wrap" }}>
            <Box>
              <Typography sx={{ color: "rgba(255,255,255,0.35)", fontSize: 11 }}>Total Income</Typography>
              <Typography sx={{ color: "#a78bfa", fontWeight: 700, fontSize: 15 }}>
                ₹{totalIncome.toLocaleString("en-IN")}
              </Typography>
            </Box>
            <Box>
              <Typography sx={{ color: "rgba(255,255,255,0.35)", fontSize: 11 }}>Expected Remaining</Typography>
              <Typography sx={{ color: expectedRemaining < 0 ? "#f87171" : "#34d399", fontWeight: 700, fontSize: 15 }}>
                ₹{expectedRemaining.toLocaleString("en-IN")}
              </Typography>
            </Box>
          </Box>
        )}
      </Paper>

      {/* ── Category Sections ── */}
      {CATEGORY_CONFIG.map(({ key, label, color }) => {
        const catItems = items.filter((i) => i.category === key);
        const catExpected = catItems.reduce((s, i) => s + i.expectedAmount, 0);
        const catActual   = catItems.reduce((s, i) => s + i.actualAmount, 0);
        const catDone     = catItems.filter((i) => i.status === "done").length;

        return (
          <Box key={key} sx={{ mb: 2.5 }}>
            {/* Section Header */}
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Box sx={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: color }} />
                <Typography sx={{ color, fontWeight: 600, fontSize: 14 }}>{label}</Typography>
                <Typography sx={{ color: "rgba(255,255,255,0.3)", fontSize: 12 }}>({catItems.length})</Typography>
              </Box>
              <Button
                size="small"
                startIcon={<AddIcon />}
                onClick={() => { setEditingItem(null); setEditingCategory(key); setOpenAddEdit(true); }}
                sx={{
                  color, fontSize: 12,
                  border: `1px solid ${color}30`,
                  "&:hover": { border: `1px solid ${color}70`, backgroundColor: `${color}0f` },
                }}
              >
                Add
              </Button>
            </Box>

            <Paper sx={{ backgroundColor: "#12094f", borderRadius: 2, overflow: "hidden" }}>
              {catItems.length > 0 ? (
                <>
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell sx={headSx}>Name</TableCell>
                          <TableCell sx={{ ...headSx, textAlign: "right" }}>Expected</TableCell>
                          <TableCell sx={{ ...headSx, textAlign: "right" }}>Actual</TableCell>
                          <TableCell sx={{ ...headSx, textAlign: "right" }}>Remaining</TableCell>
                          <TableCell sx={headSx}>Status</TableCell>
                          <TableCell sx={headSx}>Remarks</TableCell>
                          <TableCell sx={{ ...headSx, textAlign: "right" }}>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {catItems.map((item) => {
                          const sc = STATUS_CONFIG[item.status];
                          const remaining = item.expectedAmount - item.actualAmount;
                          const rowBg =
                            item.status === "done"        ? "rgba(74,222,128,0.03)"  :
                            item.status === "in_progress" ? "rgba(251,191,36,0.03)" : "transparent";
                          return (
                            <TableRow
                              key={item._id}
                              sx={{ backgroundColor: rowBg, "&:hover": { backgroundColor: "rgba(255,255,255,0.03)" } }}
                            >
                              <TableCell sx={cellSx}>{item.name}</TableCell>
                              <TableCell sx={{ ...cellSx, textAlign: "right", color: "#60a5fa" }}>
                                {fmt(item.expectedAmount)}
                              </TableCell>
                              <TableCell sx={{ ...cellSx, textAlign: "right", color: item.actualAmount > 0 ? "#4ade80" : "rgba(255,255,255,0.25)" }}>
                                {fmt(item.actualAmount)}
                              </TableCell>
                              <TableCell sx={{ ...cellSx, textAlign: "right", color: remaining > 0 ? "#fbbf24" : remaining < 0 ? "#f87171" : "rgba(255,255,255,0.25)" }}>
                                {fmt(remaining)}
                              </TableCell>
                              <TableCell sx={cellSx}>
                                <Tooltip title="Click to cycle status">
                                  <Chip
                                    label={sc.label}
                                    size="small"
                                    onClick={() => handleQuickStatus(item)}
                                    sx={{
                                      cursor: "pointer", fontSize: 11, height: 22,
                                      backgroundColor: sc.bg, color: sc.color,
                                      border: `1px solid ${sc.border}`,
                                      "&:hover": { opacity: 0.75 },
                                    }}
                                  />
                                </Tooltip>
                              </TableCell>
                              <TableCell sx={{ ...cellSx, color: "rgba(255,255,255,0.4)", maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                {item.remarks || "—"}
                              </TableCell>
                              <TableCell sx={{ ...cellSx, textAlign: "right", whiteSpace: "nowrap" }}>
                                <IconButton
                                  size="small"
                                  onClick={() => { setEditingItem(item); setEditingCategory(item.category); setOpenAddEdit(true); }}
                                  sx={{ color: "rgba(255,255,255,0.35)", "&:hover": { color: "#60a5fa" }, p: 0.5 }}
                                >
                                  <EditIcon sx={{ fontSize: 15 }} />
                                </IconButton>
                                <IconButton
                                  size="small"
                                  onClick={() => { setDeletingItemId(item._id); setOpenDelete(true); }}
                                  sx={{ color: "rgba(255,255,255,0.35)", "&:hover": { color: "#f87171" }, p: 0.5, ml: 0.5 }}
                                >
                                  <DeleteIcon sx={{ fontSize: 15 }} />
                                </IconButton>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </TableContainer>
                  {/* Category totals */}
                  <Box sx={{ display: "flex", gap: 3, px: 2, py: 1, borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                    <Typography sx={{ color: "rgba(255,255,255,0.3)", fontSize: 12 }}>
                      Expected: <span style={{ color: "#60a5fa", fontWeight: 600 }}>₹{catExpected.toLocaleString("en-IN")}</span>
                    </Typography>
                    <Typography sx={{ color: "rgba(255,255,255,0.3)", fontSize: 12 }}>
                      Paid: <span style={{ color: "#4ade80", fontWeight: 600 }}>₹{catActual.toLocaleString("en-IN")}</span>
                    </Typography>
                    <Typography sx={{ color: "rgba(255,255,255,0.3)", fontSize: 12 }}>
                      Done: <span style={{ color, fontWeight: 600 }}>{catDone}/{catItems.length}</span>
                    </Typography>
                  </Box>
                </>
              ) : (
                <Box sx={{ p: 2 }}>
                  <Typography sx={{ color: "rgba(255,255,255,0.2)", fontSize: 13 }}>
                    No {label.toLowerCase()} yet. Click Add to create one.
                  </Typography>
                </Box>
              )}
            </Paper>
          </Box>
        );
      })}

      {/* ── Money With Me Section ── */}
      <Paper sx={{ backgroundColor: "#12094f", p: 2, mb: 2.5, borderRadius: 2 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5 }}>
          <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Money With Me
          </Typography>
          <Button
            size="small"
            onClick={() => setOpenMoneyWithMe(true)}
            sx={{ color: "#a78bfa", fontSize: 12, minWidth: 0, "&:hover": { backgroundColor: "rgba(167,139,250,0.08)" } }}
          >
            Edit
          </Button>
        </Box>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
          {moneyWithMe.map((entry) => (
            <Box key={entry._id ?? entry.location}>
              <Typography sx={{ color: "rgba(255,255,255,0.35)", fontSize: 11 }}>
                {entry.location} · {moment(entry.date).format("DD MMM YYYY")}
              </Typography>
              <Typography sx={{ color: "rgba(255,255,255,0.85)", fontWeight: 600, fontSize: 15 }}>
                {entry.amount > 0 ? `₹${entry.amount.toLocaleString("en-IN")}` : "—"}
              </Typography>
            </Box>
          ))}
          {moneyWithMe.length === 0 && (
            <Typography sx={{ color: "rgba(255,255,255,0.25)", fontSize: 13 }}>
              No money-with-me entries yet. Click Edit to add.
            </Typography>
          )}
        </Box>
        {totalMoneyWithMe > 0 && (
          <Box sx={{ mt: 1.5, pt: 1.5, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
            <Typography sx={{ color: "rgba(255,255,255,0.35)", fontSize: 11 }}>Total Money With Me</Typography>
            <Typography sx={{ color: "#a78bfa", fontWeight: 700, fontSize: 15 }}>
              ₹{totalMoneyWithMe.toLocaleString("en-IN")}
            </Typography>
          </Box>
        )}
      </Paper>

      {/* ── Portals ── */}
      {openAddEdit && ReactDOM.createPortal(
        <AddEditBudgetItem
          isOpen={openAddEdit}
          closePopup={() => setOpenAddEdit(false)}
          month={month}
          existingItem={editingItem}
          defaultCategory={editingCategory}
          onSaved={(b) => setBudget(b)}
          onSuccess={(s, m) => { setIsSuccess(s); setSuccessMsg(m); }}
          onFailure={(s, m) => { setIsFailure(s); setFailureMsg(m); }}
        />,
        document.getElementById("modal") as HTMLElement
      )}

      {openIncome && ReactDOM.createPortal(
        <ManageIncome
          isOpen={openIncome}
          closePopup={() => setOpenIncome(false)}
          month={month}
          existingSalary={budget?.salary ?? 0}
          existingIncome={budget?.income ?? []}
          onSaved={(b) => setBudget(b)}
        />,
        document.getElementById("modal") as HTMLElement
      )}

      {openMoneyWithMe && ReactDOM.createPortal(
        <ManageMoneyWithMe
          isOpen={openMoneyWithMe}
          closePopup={() => setOpenMoneyWithMe(false)}
          month={month}
          existingEntries={budget?.moneyWithMe ?? []}
          onSaved={(b) => setBudget(b)}
        />,
        document.getElementById("modal") as HTMLElement
      )}

      {openDelete && ReactDOM.createPortal(
        <DeleteConfirmation
          message="Delete this budget item?"
          onCancel={() => setOpenDelete(false)}
          onConfirm={handleDeleteItem}
        />,
        document.getElementById("alert") as HTMLElement
      )}

      {openCopyConfirm && ReactDOM.createPortal(
        <DeleteConfirmation
          message={`Copy all items from ${prevMonth} into ${month}? This will replace any existing items for this month.`}
          onCancel={() => setOpenCopyConfirm(false)}
          onConfirm={handleCopyFrom}
        />,
        document.getElementById("alert") as HTMLElement
      )}

      {isSuccess && ReactDOM.createPortal(
        <SuccessModel message={successMsg} isOpen={isSuccess} onClose={() => setIsSuccess(false)} />,
        document.getElementById("success-alert") as HTMLElement
      )}
      {isFailure && ReactDOM.createPortal(
        <FailureModel message={failureMsg} openModel={isFailure} onClose={() => setIsFailure(false)} />,
        document.getElementById("failure-alert") as HTMLElement
      )}
    </Box>
  );
};

export default BudgetOverview;
