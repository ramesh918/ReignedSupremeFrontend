import { useEffect, useState } from "react";
import ReactDOM from "react-dom";
import {
  Box, Button, Typography, TextField, Paper, Grid, Tooltip,
} from "@mui/material";
import { useSelector } from "react-redux";
import moment from "moment";
import WriteJournal from "./WriteJournal";
import DeleteConfirmation from "../alerts/DeleteConfirmation";
import SuccessModel from "../alerts/Success";
import FailureModel from "../alerts/Failure";

interface AuthState { token: null | string; }
interface JournalEntry {
  _id: string; date: string; content: string; mood: string;
  highlights: string[]; gratitude: string[];
}

const MOOD_EMOJI: Record<string, string> = {
  Great: "🚀", Good: "😊", Neutral: "😐", Bad: "😔", Terrible: "😞",
};
const MOOD_COLOR: Record<string, string> = {
  Great: "#4ade80", Good: "#34d399", Neutral: "#fbbf24", Bad: "#f97316", Terrible: "#f87171",
};

const JournalPage = () => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>((s) => s.auth.token);
  const [month, setMonth] = useState(moment().format("YYYY-MM"));
  const [selectedDate, setSelectedDate] = useState(moment().format("YYYY-MM-DD"));
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [deletingId, setDeletingId] = useState("");
  const [openDelete, setOpenDelete] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [isFailure, setIsFailure] = useState(false);
  const [failureMsg, setFailureMsg] = useState("");

  const fetchEntries = async () => {
    try {
      const res = await fetch(`http://localhost:3000/journal?month=${month}`, {
        headers: { Authorization: `${token}` },
      });
      const data = await res.json();
      if (res.ok) setEntries(data);
    } catch { /* silent */ }
  };

  useEffect(() => { fetchEntries(); }, [month]);

  const entryMap: Record<string, JournalEntry> = {};
  entries.forEach((e) => { entryMap[e.date] = e; });

  // Build calendar days for the selected month
  const startOfMonth = moment(month, "YYYY-MM").startOf("month");
  const daysInMonth = startOfMonth.daysInMonth();
  const firstDayOfWeek = startOfMonth.day(); // 0=Sun

  const handleDelete = async () => {
    try {
      const res = await fetch(`http://localhost:3000/journal/${deletingId}`, {
        method: "DELETE", headers: { Authorization: `${token}` },
      });
      if (res.ok) { setIsSuccess(true); setSuccessMsg("Entry deleted"); fetchEntries(); }
    } catch { /* silent */ }
    setOpenDelete(false);
  };

  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap", mb: 3 }}>
        <Typography variant="h6" sx={{ color: "#4ade80", fontWeight: 700 }}>Daily Journal</Typography>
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
            {/* Day headers */}
            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", mb: 1 }}>
              {["S","M","T","W","T","F","S"].map((d, i) => (
                <Typography key={i} sx={{ color: "rgba(255,255,255,0.4)", fontSize: 11, textAlign: "center" }}>{d}</Typography>
              ))}
            </Box>
            {/* Calendar grid */}
            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 0.5 }}>
              {Array.from({ length: firstDayOfWeek }).map((_, i) => <Box key={`empty-${i}`} />)}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const dateStr = `${month}-${String(day).padStart(2, "0")}`;
                const entry = entryMap[dateStr];
                const isSelected = selectedDate === dateStr;
                const isToday = dateStr === moment().format("YYYY-MM-DD");
                return (
                  <Tooltip key={day} title={entry ? `${MOOD_EMOJI[entry.mood]} ${entry.mood}` : "No entry"}>
                    <Box onClick={() => setSelectedDate(dateStr)}
                      sx={{
                        aspectRatio: "1", display: "flex", flexDirection: "column",
                        alignItems: "center", justifyContent: "center", borderRadius: 1,
                        cursor: "pointer", position: "relative",
                        backgroundColor: isSelected ? "rgba(74,222,128,0.2)" : "transparent",
                        border: isToday ? "1px solid rgba(74,222,128,0.5)" : "1px solid transparent",
                        "&:hover": { backgroundColor: "rgba(255,255,255,0.05)" },
                      }}>
                      <Typography sx={{ color: isSelected ? "#4ade80" : "rgba(255,255,255,0.7)", fontSize: 13 }}>{day}</Typography>
                      {entry && (
                        <Box sx={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: MOOD_COLOR[entry.mood] ?? "#a78bfa", mt: 0.2 }} />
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
                  border: selectedDate === e.date ? "1px solid rgba(74,222,128,0.4)" : "1px solid transparent",
                  "&:hover": { border: "1px solid rgba(255,255,255,0.15)" } }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Typography sx={{ fontSize: 16 }}>{MOOD_EMOJI[e.mood]}</Typography>
                    <Typography sx={{ color: "rgba(255,255,255,0.8)", fontSize: 13 }}>
                      {moment(e.date).format("DD MMM")}
                    </Typography>
                  </Box>
                  <Button size="small" onClick={(ev) => { ev.stopPropagation(); setDeletingId(e._id); setOpenDelete(true); }}
                    sx={{ color: "#f87171", minWidth: 0, fontSize: 11 }}>Del</Button>
                </Box>
                {e.content && (
                  <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 12, mt: 0.5,
                    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {e.content.slice(0, 60)}…
                  </Typography>
                )}
              </Paper>
            ))}
          </Box>
        </Grid>

        {/* Write panel */}
        <Grid item xs={12} md={7}>
          <WriteJournal
            date={selectedDate}
            onSaved={fetchEntries}
            onSuccess={(s, m) => { setIsSuccess(s); setSuccessMsg(m); }}
            onFailure={(s, m) => { setIsFailure(s); setFailureMsg(m); }}
          />
        </Grid>
      </Grid>

      {openDelete && ReactDOM.createPortal(
        <DeleteConfirmation message="Delete this journal entry?" onCancel={() => setOpenDelete(false)} onConfirm={handleDelete} />,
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

export default JournalPage;
