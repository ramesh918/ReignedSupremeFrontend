import { useEffect, useState } from "react";
import ReactDOM from "react-dom";
import {
  Box, Button, Typography, Table, TableHead, TableBody,
  TableRow, TableCell, TableContainer, Paper, TablePagination,
  TextField, Chip,
} from "@mui/material";
import { useSelector, useDispatch } from "react-redux";
import moment from "moment";
import { RootState } from "../../store";
import { setSelectedMonth } from "../../store/expenseSlice";
import AddExpense from "./AddExpense";
import ExpenseSummary from "./ExpenseSummary";
import DeleteConfirmation from "../alerts/DeleteConfirmation";
import SuccessModel from "../alerts/Success";
import FailureModel from "../alerts/Failure";

interface AuthState { token: null | string; }

interface Expense {
  _id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
}

interface SummaryItem { _id: string; total: number; }

const CATEGORY_COLORS: Record<string, string> = {
  Food: "#4ade80", Transport: "#60a5fa", Entertainment: "#f472b6",
  Health: "#34d399", Shopping: "#fbbf24", Bills: "#f87171", Other: "#a78bfa",
};

const ListExpenses = () => {
  const dispatch = useDispatch();
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>((s) => s.auth.token);
  const selectedMonth = useSelector<RootState, string>((s) => s.expenses.selectedMonth);

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [summary, setSummary] = useState<SummaryItem[]>([]);
  const [total, setTotal] = useState(0);
  const [showSummary, setShowSummary] = useState(false);
  const [openAdd, setOpenAdd] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deletingId, setDeletingId] = useState("");
  const [openDelete, setOpenDelete] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [isFailure, setIsFailure] = useState(false);
  const [failureMsg, setFailureMsg] = useState("");
  const [page, setPage] = useState(0);
  const rowsPerPage = 10;

  const fetchExpenses = async () => {
    try {
      const res = await fetch(`http://localhost:3000/expenses?month=${selectedMonth}`, {
        headers: { Authorization: `${token}` },
      });
      const data = await res.json();
      if (res.ok) setExpenses(data);
    } catch { /* silent */ }
  };

  const fetchSummary = async () => {
    try {
      const res = await fetch(`http://localhost:3000/expenses/summary?month=${selectedMonth}`, {
        headers: { Authorization: `${token}` },
      });
      const data = await res.json();
      if (res.ok) { setSummary(data.summary); setTotal(data.total); }
    } catch { /* silent */ }
  };

  useEffect(() => {
    fetchExpenses();
    fetchSummary();
  }, [selectedMonth]);

  const handleExport = async () => {
    try {
      const res = await fetch(`http://localhost:3000/expenses/export?month=${selectedMonth}`, {
        headers: { Authorization: `${token}` },
      });
      if (!res.ok) {
        setIsFailure(true); setFailureMsg("Failed to export expenses");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `expenses-${selectedMonth}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setIsFailure(true); setFailureMsg("An error occurred while exporting");
    }
  };

  const handleDelete = async () => {
    try {
      const res = await fetch(`http://localhost:3000/expenses/${deletingId}`, {
        method: "DELETE",
        headers: { Authorization: `${token}` },
      });
      if (res.ok) {
        setIsSuccess(true); setSuccessMsg("Expense deleted");
        fetchExpenses(); fetchSummary();
      }
    } catch { /* silent */ }
    setOpenDelete(false);
  };

  return (
    <Box>
      {/* Header row */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap", mb: 2 }}>
        <Typography variant="h6" sx={{ color: "#4ade80", fontWeight: 700 }}>Expenses</Typography>
        <TextField
          type="month"
          value={selectedMonth}
          onChange={(e) => dispatch(setSelectedMonth(e.target.value))}
          size="small"
          InputLabelProps={{ shrink: true }}
          sx={{
            "& input": { color: "white" },
            "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.2)" },
          }}
        />
        <Button
          onClick={() => setOpenAdd(true)}
          sx={{ color: "#4ade80", border: "1px solid rgba(74,222,128,0.35)", fontSize: "13px",
            "&:hover": { border: "1px solid #4ade80", backgroundColor: "rgba(74,222,128,0.08)" } }}
        >
          + Add Expense
        </Button>
        <Button
          onClick={() => setShowSummary((p) => !p)}
          sx={{ color: "rgba(255,255,255,0.7)", border: "1px solid rgba(255,255,255,0.15)", fontSize: "13px",
            "&:hover": { border: "1px solid rgba(255,255,255,0.35)", backgroundColor: "rgba(255,255,255,0.05)" } }}
        >
          {showSummary ? "Hide Summary" : "Show Summary"}
        </Button>
        <Button
          onClick={handleExport}
          sx={{ color: "rgba(255,255,255,0.7)", border: "1px solid rgba(255,255,255,0.15)", fontSize: "13px",
            "&:hover": { border: "1px solid rgba(255,255,255,0.35)", backgroundColor: "rgba(255,255,255,0.05)" } }}
        >
          Download Excel
        </Button>
        <Typography sx={{ color: "rgba(255,255,255,0.6)", ml: "auto", fontSize: 14 }}>
          Month Total: <span style={{ color: "white", fontWeight: 700 }}>₹{total.toLocaleString("en-IN")}</span>
        </Typography>
      </Box>

      {/* Summary chart */}
      {showSummary && <ExpenseSummary summary={summary} total={total} month={selectedMonth} />}

      {/* Table */}
      {expenses.length > 0 ? (
        <>
          <TableContainer component={Paper} sx={{ backgroundColor: "#12094f", mt: 2, maxHeight: 420, overflowY: "auto" }}>
            <Table>
              <TableHead>
                <TableRow>
                  {["Date", "Category", "Description", "Amount", "Actions"].map((h) => (
                    <TableCell key={h} sx={{ color: "#4ade80", fontWeight: 600, borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
                      {h}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {expenses.slice(page * rowsPerPage, (page + 1) * rowsPerPage).map((exp) => (
                  <TableRow key={exp._id} sx={{ "&:hover": { backgroundColor: "rgba(255,255,255,0.03)" } }}>
                    <TableCell sx={{ color: "rgba(255,255,255,0.7)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                      {moment(exp.date).format("DD MMM YYYY")}
                    </TableCell>
                    <TableCell sx={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                      <Chip
                        label={exp.category}
                        size="small"
                        sx={{ backgroundColor: `${CATEGORY_COLORS[exp.category]}22`, color: CATEGORY_COLORS[exp.category], border: `1px solid ${CATEGORY_COLORS[exp.category]}55` }}
                      />
                    </TableCell>
                    <TableCell sx={{ color: "rgba(255,255,255,0.8)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                      {exp.description}
                    </TableCell>
                    <TableCell sx={{ color: "white", fontWeight: 600, borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                      ₹{exp.amount.toLocaleString("en-IN")}
                    </TableCell>
                    <TableCell sx={{ borderBottom: "1px solid rgba(255,255,255,0.05)", whiteSpace: "nowrap" }}>
                      <Button size="small" onClick={() => { setEditingExpense(exp); setOpenAdd(true); }}
                        sx={{ color: "#60a5fa", minWidth: 0, mr: 1 }}>Edit</Button>
                      <Button size="small" onClick={() => { setDeletingId(exp._id); setOpenDelete(true); }}
                        sx={{ color: "#f87171", minWidth: 0 }}>Del</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            component="div"
            count={expenses.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(_, p) => setPage(p)}
            rowsPerPageOptions={[10]}
            sx={{ color: "white" }}
          />
        </>
      ) : (
        <Typography sx={{ color: "rgba(255,255,255,0.4)", mt: 3 }}>
          No expenses recorded for {selectedMonth}. Click "+ Add Expense" to start.
        </Typography>
      )}

      {openAdd && ReactDOM.createPortal(
        <AddExpense
          isOpen={openAdd}
          closePopup={() => { setOpenAdd(false); setEditingExpense(null); }}
          onSuccess={(s, m) => { setIsSuccess(s); setSuccessMsg(m); }}
          onFailure={(s, m) => { setIsFailure(s); setFailureMsg(m); }}
          onSaved={() => { fetchExpenses(); fetchSummary(); }}
          existing={editingExpense}
        />,
        document.getElementById("modal") as HTMLElement
      )}

      {openDelete && ReactDOM.createPortal(
        <DeleteConfirmation
          message="Delete this expense?"
          onCancel={() => setOpenDelete(false)}
          onConfirm={handleDelete}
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

export default ListExpenses;
