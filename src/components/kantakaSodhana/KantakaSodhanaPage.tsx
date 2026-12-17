import { useEffect, useState } from "react";
import ReactDOM from "react-dom";
import {
  Box, Button, Typography, TextField, Paper, Grid, Tooltip,
} from "@mui/material";
import { useSelector } from "react-redux";
import moment from "moment";
import WriteKantakaSodhana from "./WriteKantakaSodhana";
import DeleteConfirmation from "../alerts/DeleteConfirmation";
import SuccessModel from "../alerts/Success";
import FailureModel from "../alerts/Failure";

interface AuthState { token: null | string; }
interface KantakaSodhanaEntry {
  _id: string; date: string; notes: string; intensity: string;
  remedies: string[]; observations: string[];
}

const INTENSITY_EMOJI: Record<string, string> = {
  Severe: "🔴", High: "🟠", Moderate: "🟡", Low: "🟢", Resolved: "✅",
};
const INTENSITY_COLOR: Record<string, string> = {
  Severe: "#f87171", High: "#f97316", Moderate: "#fbbf24", Low: "#34d399", Resolved: "#4ade80",
};

const KantakaSodhanaPage = () => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>((s) => s.auth.token);
  const [month, setMonth] = useState(moment().format("YYYY-MM"));
  const [selectedDate, setSelectedDate] = useState(moment().format("YYYY-MM-DD"));
  const [entries, setEntries] = useState<KantakaSodhanaEntry[]>([]);
  const [deletingId, setDeletingId] = useState("");
  const [openDelete, setOpenDelete] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [isFailure, setIsFailure] = useState(false);
  const [failureMsg, setFailureMsg] = useState("");

  const fetchEntries = async () => {
    try {
      const res = await fetch(`http://localhost:3000/kantaka-sodhana?month=${month}`, {
        headers: { Authorization: `${token}` },
      });
      const data = await res.json();
      if (res.ok) setEntries(data);
    } catch { /* silent */ }
  };

  useEffect(() => { fetchEntries(); }, [month]);

  const entryMap: Record<string, KantakaSodhanaEntry> = {};
  entries.forEach((e) => { entryMap[e.date] = e; });

  const startOfMonth = moment(month, "YYYY-MM").startOf("month");
  const daysInMonth = startOfMonth.daysInMonth();
  const firstDayOfWeek = startOfMonth.day();

  const handleDelete = async () => {
    try {
      const res = await fetch(`http://localhost:3000/kantaka-sodhana/${deletingId}`, {
        method: "DELETE", headers: { Authorization: `${token}` },
      });
      if (res.ok) { setIsSuccess(true); setSuccessMsg("Entry deleted"); fetchEntries(); }
    } catch { /* silent */ }
    setOpenDelete(false);
  };

  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap", mb: 3 }}>
        <Typography variant="h6" sx={{ color: "#f59e0b", fontWeight: 700 }}>Kantaka Sodhana</Typography>
        <TextField type="month" value={month} onChange={(e) => setMonth(e.target.value)} size="small"
          InputLabelProps={{ shrink: true }}
          sx={{ "& input": { color: "white" }, "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.2)" } }}
        />
        <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>
          {entries.length} entries this month
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Calendar */}
        <Grid item xs={12} md={5}>
          <Paper sx={{ backgroundColor: "#12094f", p: 2, borderRadius: 2 }}>
            <Typography sx={{ color: "white", fontWeight: 600, mb: 2, textAlign: "center" }}>
              {moment(month, "YYYY-MM").format("MMMM YYYY")}
            </Typography>
            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", mb: 1 }}>
              {["S","M","T","W","T","F","S"].map((d, i) => (
                <Typography key={i} sx={{ color: "rgba(255,255,255,0.4)", fontSize: 11, textAlign: "center" }}>{d}</Typography>
              ))}
            </Box>
            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 0.5 }}>
              {Array.from({ length: firstDayOfWeek }).map((_, i) => <Box key={`empty-${i}`} />)}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const dateStr = `${month}-${String(day).padStart(2, "0")}`;
                const entry = entryMap[dateStr];
                const isSelected = selectedDate === dateStr;
                const isToday = dateStr === moment().format("YYYY-MM-DD");
                return (
                  <Tooltip key={day} title={entry ? `${INTENSITY_EMOJI[entry.intensity]} ${entry.intensity}` : "No entry"}>
                    <Box onClick={() => setSelectedDate(dateStr)}
                      sx={{
                        aspectRatio: "1", display: "flex", flexDirection: "column",
                        alignItems: "center", justifyContent: "center", borderRadius: 1,
                        cursor: "pointer", position: "relative",
                        backgroundColor: isSelected ? "rgba(245,158,11,0.2)" : "transparent",
                        border: isToday ? "1px solid rgba(245,158,11,0.5)" : "1px solid transparent",
                        "&:hover": { backgroundColor: "rgba(255,255,255,0.05)" },
                      }}>
                      <Typography sx={{ color: isSelected ? "#f59e0b" : "rgba(255,255,255,0.7)", fontSize: 13 }}>{day}</Typography>
                      {entry && (
                        <Box sx={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: INTENSITY_COLOR[entry.intensity] ?? "#f59e0b", mt: 0.2 }} />
                      )}
                    </Box>
                  </Tooltip>
                );
              })}
            </Box>
          </Paper>

          {/* Recent entries list */}
          <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: 12, mt: 2, mb: 1 }}>Recent Entries</Typography>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            {entries.slice(0, 5).map((e) => (
              <Paper key={e._id} onClick={() => setSelectedDate(e.date)}
                sx={{ backgroundColor: "#12094f", p: 1.5, borderRadius: 1, cursor: "pointer",
                  border: selectedDate === e.date ? "1px solid rgba(245,158,11,0.4)" : "1px solid transparent",
                  "&:hover": { border: "1px solid rgba(255,255,255,0.15)" } }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Typography sx={{ fontSize: 16 }}>{INTENSITY_EMOJI[e.intensity]}</Typography>
                    <Typography sx={{ color: "rgba(255,255,255,0.8)", fontSize: 13 }}>
                      {moment(e.date).format("DD MMM")}
                    </Typography>
                  </Box>
                  <Button size="small" onClick={(ev) => { ev.stopPropagation(); setDeletingId(e._id); setOpenDelete(true); }}
                    sx={{ color: "#f87171", minWidth: 0, fontSize: 11 }}>Del</Button>
                </Box>
                {e.notes && (
                  <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 12, mt: 0.5,
                    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {e.notes.slice(0, 60)}…
                  </Typography>
                )}
              </Paper>
            ))}
          </Box>
        </Grid>

        {/* Write panel */}
        <Grid item xs={12} md={7}>
          <WriteKantakaSodhana
            date={selectedDate}
            onSaved={fetchEntries}
            onSuccess={(s, m) => { setIsSuccess(s); setSuccessMsg(m); }}
            onFailure={(s, m) => { setIsFailure(s); setFailureMsg(m); }}
          />
        </Grid>
      </Grid>

      {openDelete && ReactDOM.createPortal(
        <DeleteConfirmation message="Delete this entry?" onCancel={() => setOpenDelete(false)} onConfirm={handleDelete} />,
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

export default KantakaSodhanaPage;
