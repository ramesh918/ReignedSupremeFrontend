import { useEffect, useState } from "react";
import ReactDOM from "react-dom";
import {
  Box, Button, Typography, Table, TableHead, TableBody, TableRow,
  TableCell, TableContainer, Paper, Chip,
} from "@mui/material";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { useSelector } from "react-redux";
import moment from "moment";
import AddStock from "./AddStock";
import DeleteConfirmation from "../alerts/DeleteConfirmation";
import SuccessModel from "../alerts/Success";
import FailureModel from "../alerts/Failure";

ChartJS.register(ArcElement, Tooltip, Legend);

interface AuthState { token: null | string; }
interface StockItem {
  _id: string; symbol: string; companyName: string; exchange: string;
  quantity: number; buyPrice: number; buyDate: string; sector: string; notes: string;
}

const SECTOR_COLORS = ["#4ade80","#60a5fa","#f472b6","#fbbf24","#34d399","#a78bfa","#f87171","#38bdf8","#fb923c"];

const ListStocks = () => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>((s) => s.auth.token);
  const [stocks, setStocks] = useState<StockItem[]>([]);
  const [openAdd, setOpenAdd] = useState(false);
  const [editingStock, setEditingStock] = useState<StockItem | null>(null);
  const [deletingId, setDeletingId] = useState("");
  const [openDelete, setOpenDelete] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [isFailure, setIsFailure] = useState(false);
  const [failureMsg, setFailureMsg] = useState("");

  const fetchStocks = async () => {
    try {
      const res = await fetch("http://localhost:3000/stocks", { headers: { Authorization: `${token}` } });
      const data = await res.json();
      if (res.ok) setStocks(data);
    } catch { /* silent */ }
  };

  useEffect(() => { fetchStocks(); }, []);

  const handleDelete = async () => {
    try {
      const res = await fetch(`http://localhost:3000/stocks/${deletingId}`, {
        method: "DELETE", headers: { Authorization: `${token}` },
      });
      if (res.ok) { setIsSuccess(true); setSuccessMsg("Stock removed"); fetchStocks(); }
    } catch { /* silent */ }
    setOpenDelete(false);
  };

  const totalInvested = stocks.reduce((s, st) => s + st.quantity * st.buyPrice, 0);

  // Sector breakdown for chart
  const sectorMap: Record<string, number> = {};
  stocks.forEach((st) => {
    const key = st.sector || "Other";
    sectorMap[key] = (sectorMap[key] || 0) + st.quantity * st.buyPrice;
  });
  const sectors = Object.keys(sectorMap);
  const chartData = {
    labels: sectors,
    datasets: [{ data: sectors.map((s) => sectorMap[s]), backgroundColor: sectors.map((_, i) => SECTOR_COLORS[i % SECTOR_COLORS.length]), borderWidth: 0 }],
  };

  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap", mb: 2 }}>
        <Typography variant="h6" sx={{ color: "#4ade80", fontWeight: 700 }}>Stock Portfolio</Typography>
        <Button onClick={() => { setEditingStock(null); setOpenAdd(true); }}
          sx={{ color: "#4ade80", border: "1px solid rgba(74,222,128,0.35)", fontSize: "13px",
            "&:hover": { border: "1px solid #4ade80", backgroundColor: "rgba(74,222,128,0.08)" } }}>
          + Add Stock
        </Button>
        <Typography sx={{ color: "rgba(255,255,255,0.6)", ml: "auto", fontSize: 14 }}>
          Total Invested: <span style={{ color: "white", fontWeight: 700 }}>₹{totalInvested.toLocaleString("en-IN")}</span>
        </Typography>
      </Box>

      {stocks.length > 0 && (
        <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap", mb: 3, alignItems: "flex-start" }}>
          {/* Summary cards */}
          <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
            {[
              { label: "Holdings", value: stocks.length, suffix: " stocks" },
              { label: "Invested", value: `₹${totalInvested.toLocaleString("en-IN")}`, suffix: "" },
              { label: "Sectors", value: sectors.length, suffix: "" },
            ].map(({ label, value, suffix }) => (
              <Paper key={label} sx={{ backgroundColor: "#12094f", p: 2, borderRadius: 2, minWidth: 120 }}>
                <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: 12 }}>{label}</Typography>
                <Typography sx={{ color: "white", fontWeight: 700, fontSize: 18 }}>{value}{suffix}</Typography>
              </Paper>
            ))}
          </Box>
          {/* Sector doughnut */}
          {sectors.length > 0 && (
            <Box sx={{ width: 160, height: 160 }}>
              <Doughnut data={chartData} options={{ plugins: { legend: { display: false } }, cutout: "60%" }} />
            </Box>
          )}
          {/* Sector legend */}
          <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5, justifyContent: "center" }}>
            {sectors.map((sec, i) => (
              <Box key={sec} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Box sx={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: SECTOR_COLORS[i % SECTOR_COLORS.length] }} />
                <Typography sx={{ color: "rgba(255,255,255,0.7)", fontSize: 13 }}>{sec}</Typography>
                <Typography sx={{ color: "white", fontSize: 13, fontWeight: 600 }}>₹{sectorMap[sec].toLocaleString("en-IN")}</Typography>
              </Box>
            ))}
          </Box>
        </Box>
      )}

      {stocks.length > 0 ? (
        <TableContainer component={Paper} sx={{ backgroundColor: "#12094f", maxHeight: 400, overflowY: "auto" }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                {["Symbol", "Company", "Exchange", "Sector", "Qty", "Buy Price", "Invested", "Buy Date", "Notes", "Actions"].map((h) => (
                  <TableCell key={h} sx={{ color: "#4ade80", fontWeight: 600, borderBottom: "1px solid rgba(255,255,255,0.1)", whiteSpace: "nowrap" }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {stocks.map((st) => (
                <TableRow key={st._id} sx={{ "&:hover": { backgroundColor: "rgba(255,255,255,0.03)" } }}>
                  <TableCell sx={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                    <Chip label={st.symbol} size="small" sx={{ backgroundColor: "rgba(74,222,128,0.15)", color: "#4ade80", fontWeight: 700 }} />
                  </TableCell>
                  <TableCell sx={{ color: "rgba(255,255,255,0.8)", borderBottom: "1px solid rgba(255,255,255,0.05)", maxWidth: 150 }}>{st.companyName}</TableCell>
                  <TableCell sx={{ color: "rgba(255,255,255,0.6)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>{st.exchange}</TableCell>
                  <TableCell sx={{ color: "rgba(255,255,255,0.6)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>{st.sector}</TableCell>
                  <TableCell sx={{ color: "white", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>{st.quantity}</TableCell>
                  <TableCell sx={{ color: "white", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>₹{st.buyPrice.toLocaleString("en-IN")}</TableCell>
                  <TableCell sx={{ color: "#4ade80", fontWeight: 600, borderBottom: "1px solid rgba(255,255,255,0.05)" }}>₹{(st.quantity * st.buyPrice).toLocaleString("en-IN")}</TableCell>
                  <TableCell sx={{ color: "rgba(255,255,255,0.6)", borderBottom: "1px solid rgba(255,255,255,0.05)", whiteSpace: "nowrap" }}>{moment(st.buyDate).format("DD MMM YYYY")}</TableCell>
                  <TableCell sx={{ color: "rgba(255,255,255,0.5)", borderBottom: "1px solid rgba(255,255,255,0.05)", maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{st.notes}</TableCell>
                  <TableCell sx={{ borderBottom: "1px solid rgba(255,255,255,0.05)", whiteSpace: "nowrap" }}>
                    <Button size="small" onClick={() => { setEditingStock(st); setOpenAdd(true); }} sx={{ color: "#60a5fa", minWidth: 0, mr: 1 }}>Edit</Button>
                    <Button size="small" onClick={() => { setDeletingId(st._id); setOpenDelete(true); }} sx={{ color: "#f87171", minWidth: 0 }}>Del</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <Typography sx={{ color: "rgba(255,255,255,0.4)", mt: 3 }}>
          No stocks added yet. Click "+ Add Stock" to log your first holding.
        </Typography>
      )}

      {openAdd && ReactDOM.createPortal(
        <AddStock isOpen={openAdd} closePopup={() => { setOpenAdd(false); setEditingStock(null); }}
          onSuccess={(s, m) => { setIsSuccess(s); setSuccessMsg(m); }}
          onFailure={(s, m) => { setIsFailure(s); setFailureMsg(m); }}
          onSaved={fetchStocks} existing={editingStock} />,
        document.getElementById("modal") as HTMLElement
      )}
      {openDelete && ReactDOM.createPortal(
        <DeleteConfirmation message="Remove this stock holding?" onCancel={() => setOpenDelete(false)} onConfirm={handleDelete} />,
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

export default ListStocks;
