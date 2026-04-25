import { useEffect, useState } from "react";
import ReactDOM from "react-dom";
import {
  Box, Button, Typography, TextField, Paper, Chip, Table, TableHead,
  TableBody, TableRow, TableCell, TableContainer, Dialog, DialogTitle,
  DialogContent, DialogActions,
} from "@mui/material";
import { useSelector } from "react-redux";
import moment from "moment";
import DeleteConfirmation from "../alerts/DeleteConfirmation";
import SuccessModel from "../alerts/Success";
import FailureModel from "../alerts/Failure";

interface AuthState { token: null | string; }
interface Contact {
  _id: string; name: string; role: string; company: string; linkedIn: string;
  metOn: string; context: string; tags: string[]; notes: string; followUpDate: string;
}

const EMPTY: Omit<Contact, "_id"> = {
  name: "", role: "", company: "", linkedIn: "",
  metOn: moment().format("YYYY-MM-DD"), context: "", tags: [], notes: "",
  followUpDate: "",
};

const fieldSx = {
  "& input, & textarea": { color: "white" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
  "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.5)" },
};

const NetworkPage = () => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>((s) => s.auth.token);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [search, setSearch] = useState("");
  const [openForm, setOpenForm] = useState(false);
  const [form, setForm] = useState<any>({ ...EMPTY });
  const [editing, setEditing] = useState<Contact | null>(null);
  const [tagInput, setTagInput] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [openDelete, setOpenDelete] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [isFailure, setIsFailure] = useState(false);
  const [failureMsg, setFailureMsg] = useState("");

  const fetchContacts = async (q = "") => {
    try {
      const url = q ? `http://localhost:3000/contacts?search=${q}` : "http://localhost:3000/contacts";
      const res = await fetch(url, { headers: { Authorization: `${token}` } });
      const data = await res.json();
      if (res.ok) setContacts(data);
    } catch { /* silent */ }
  };

  useEffect(() => { fetchContacts(); }, []);

  const handleOpenAdd = () => { setEditing(null); setForm({ ...EMPTY }); setTagInput(""); setOpenForm(true); };
  const handleOpenEdit = (c: Contact) => { setEditing(c); setForm({ ...c, metOn: c.metOn ? moment(c.metOn).format("YYYY-MM-DD") : "", followUpDate: c.followUpDate ? moment(c.followUpDate).format("YYYY-MM-DD") : "" }); setTagInput(""); setOpenForm(true); };

  const handleSubmit = async () => {
    try {
      const url = editing ? `http://localhost:3000/contacts/${editing._id}` : "http://localhost:3000/contacts";
      const res = await fetch(url, {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", Authorization: `${token}` },
        body: JSON.stringify(form),
      });
      if (res.ok) { setIsSuccess(true); setSuccessMsg(editing ? "Contact updated!" : "Contact added!"); fetchContacts(); setOpenForm(false); }
      else { const d = await res.json(); setIsFailure(true); setFailureMsg(d.error || "Failed"); }
    } catch { setIsFailure(true); setFailureMsg("An error occurred"); }
  };

  const handleDelete = async () => {
    try {
      const res = await fetch(`http://localhost:3000/contacts/${deletingId}`, { method: "DELETE", headers: { Authorization: `${token}` } });
      if (res.ok) { setIsSuccess(true); setSuccessMsg("Contact deleted"); fetchContacts(); }
    } catch { /* silent */ }
    setOpenDelete(false);
  };

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !form.tags.includes(t)) setForm((p: any) => ({ ...p, tags: [...p.tags, t] }));
    setTagInput("");
  };

  const dueFollowUps = contacts.filter((c) => c.followUpDate && moment(c.followUpDate).isSameOrBefore(moment().add(7, "days")));

  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap", mb: 2 }}>
        <Typography variant="h6" sx={{ color: "#4ade80", fontWeight: 700 }}>Network</Typography>
        <TextField size="small" value={search} onChange={(e) => { setSearch(e.target.value); fetchContacts(e.target.value); }}
          placeholder="Search by name, company, tag..."
          sx={{ "& input": { color: "white" }, "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.2)" }, minWidth: 220 }}
          inputProps={{ style: { color: "white" } }}
        />
        <Button onClick={handleOpenAdd}
          sx={{ color: "#4ade80", border: "1px solid rgba(74,222,128,0.35)", fontSize: "13px",
            "&:hover": { border: "1px solid #4ade80", backgroundColor: "rgba(74,222,128,0.08)" } }}>
          + Add Contact
        </Button>
        <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: 13, ml: "auto" }}>
          {contacts.length} contacts
          {dueFollowUps.length > 0 && <span style={{ color: "#f87171", marginLeft: 8 }}>· {dueFollowUps.length} follow-up{dueFollowUps.length > 1 ? "s" : ""} due</span>}
        </Typography>
      </Box>

      {contacts.length > 0 ? (
        <TableContainer component={Paper} sx={{ backgroundColor: "#12094f", maxHeight: 500, overflowY: "auto" }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                {["Name", "Role", "Company", "Met On", "Tags", "Follow Up", "Actions"].map((h) => (
                  <TableCell key={h} sx={{ color: "#4ade80", fontWeight: 600, borderBottom: "1px solid rgba(255,255,255,0.1)", whiteSpace: "nowrap" }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {contacts.map((c) => {
                const followUpDue = c.followUpDate && moment(c.followUpDate).isSameOrBefore(moment().add(7, "days"));
                return (
                  <TableRow key={c._id} sx={{ "&:hover": { backgroundColor: "rgba(255,255,255,0.03)" } }}>
                    <TableCell sx={{ color: "white", fontWeight: 600, borderBottom: "1px solid rgba(255,255,255,0.05)" }}>{c.name}</TableCell>
                    <TableCell sx={{ color: "rgba(255,255,255,0.7)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>{c.role}</TableCell>
                    <TableCell sx={{ color: "rgba(255,255,255,0.7)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>{c.company}</TableCell>
                    <TableCell sx={{ color: "rgba(255,255,255,0.5)", borderBottom: "1px solid rgba(255,255,255,0.05)", whiteSpace: "nowrap" }}>{c.metOn ? moment(c.metOn).format("DD MMM YY") : "—"}</TableCell>
                    <TableCell sx={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                      <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap" }}>
                        {c.tags.map((t) => <Chip key={t} label={t} size="small" sx={{ height: 18, fontSize: 10, backgroundColor: "rgba(96,165,250,0.15)", color: "#60a5fa" }} />)}
                      </Box>
                    </TableCell>
                    <TableCell sx={{ borderBottom: "1px solid rgba(255,255,255,0.05)", whiteSpace: "nowrap" }}>
                      {c.followUpDate ? (
                        <Chip label={moment(c.followUpDate).format("DD MMM")} size="small"
                          sx={{ height: 18, fontSize: 10, backgroundColor: followUpDue ? "rgba(239,68,68,0.2)" : "rgba(255,255,255,0.1)", color: followUpDue ? "#f87171" : "rgba(255,255,255,0.5)" }} />
                      ) : "—"}
                    </TableCell>
                    <TableCell sx={{ borderBottom: "1px solid rgba(255,255,255,0.05)", whiteSpace: "nowrap" }}>
                      <Button size="small" onClick={() => handleOpenEdit(c)} sx={{ color: "#60a5fa", minWidth: 0, mr: 1 }}>Edit</Button>
                      <Button size="small" onClick={() => { setDeletingId(c._id); setOpenDelete(true); }} sx={{ color: "#f87171", minWidth: 0 }}>Del</Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <Typography sx={{ color: "rgba(255,255,255,0.4)", mt: 3 }}>
          No contacts yet. Click "+ Add Contact" to start building your network.
        </Typography>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={openForm} onClose={() => setOpenForm(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ backgroundColor: "#0d0835", color: "#4ade80", fontWeight: 700 }}>
          {editing ? "Edit Contact" : "Add Contact"}
        </DialogTitle>
        <DialogContent sx={{ backgroundColor: "#0d0835" }}>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1, mt: 1 }}>
            {[
              { label: "Name *", name: "name" }, { label: "Role", name: "role" },
              { label: "Company", name: "company" }, { label: "LinkedIn", name: "linkedIn" },
            ].map(({ label, name }) => (
              <TextField key={name} label={label} value={form[name] || ""} size="small"
                onChange={(e) => setForm((p: any) => ({ ...p, [name]: e.target.value }))}
                sx={fieldSx} InputLabelProps={{ style: { color: "rgba(255,255,255,0.5)" } }} inputProps={{ style: { color: "white" } }} />
            ))}
            <TextField label="Met On" type="date" value={form.metOn || ""} size="small"
              onChange={(e) => setForm((p: any) => ({ ...p, metOn: e.target.value }))}
              sx={fieldSx} InputLabelProps={{ shrink: true, style: { color: "rgba(255,255,255,0.5)" } }} inputProps={{ style: { color: "white" } }} />
            <TextField label="Follow Up Date" type="date" value={form.followUpDate || ""} size="small"
              onChange={(e) => setForm((p: any) => ({ ...p, followUpDate: e.target.value }))}
              sx={fieldSx} InputLabelProps={{ shrink: true, style: { color: "rgba(255,255,255,0.5)" } }} inputProps={{ style: { color: "white" } }} />
          </Box>
          <TextField label="Context (where/how met)" value={form.context || ""} fullWidth margin="dense"
            onChange={(e) => setForm((p: any) => ({ ...p, context: e.target.value }))}
            sx={fieldSx} InputLabelProps={{ style: { color: "rgba(255,255,255,0.5)" } }} inputProps={{ style: { color: "white" } }} />
          <TextField label="Notes" value={form.notes || ""} fullWidth multiline rows={2} margin="dense"
            onChange={(e) => setForm((p: any) => ({ ...p, notes: e.target.value }))}
            sx={fieldSx} InputLabelProps={{ style: { color: "rgba(255,255,255,0.5)" } }} />
          <Box sx={{ display: "flex", gap: 1, mt: 1, alignItems: "center" }}>
            <TextField size="small" value={tagInput} onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }}
              placeholder="Add tag, press Enter" sx={{ ...fieldSx, flex: 1 }} inputProps={{ style: { color: "white" } }} />
            <Button size="small" onClick={addTag} sx={{ color: "#60a5fa", border: "1px solid rgba(96,165,250,0.35)" }}>Add</Button>
          </Box>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, mt: 1 }}>
            {(form.tags || []).map((t: string) => (
              <Chip key={t} label={t} size="small" onDelete={() => setForm((p: any) => ({ ...p, tags: p.tags.filter((x: string) => x !== t) }))}
                sx={{ backgroundColor: "rgba(96,165,250,0.15)", color: "#60a5fa", "& .MuiChip-deleteIcon": { color: "#60a5fa" } }} />
            ))}
          </Box>
        </DialogContent>
        <DialogActions sx={{ backgroundColor: "#0d0835" }}>
          <Button onClick={() => setOpenForm(false)} sx={{ color: "rgba(255,255,255,0.5)" }}>Cancel</Button>
          <Button onClick={handleSubmit} sx={{ color: "#4ade80" }}>{editing ? "Update" : "Add"}</Button>
        </DialogActions>
      </Dialog>

      {openDelete && ReactDOM.createPortal(<DeleteConfirmation message="Delete this contact?" onCancel={() => setOpenDelete(false)} onConfirm={handleDelete} />, document.getElementById("alert") as HTMLElement)}
      {isSuccess && ReactDOM.createPortal(<SuccessModel message={successMsg} isOpen={isSuccess} onClose={() => setIsSuccess(false)} />, document.getElementById("success-alert") as HTMLElement)}
      {isFailure && ReactDOM.createPortal(<FailureModel message={failureMsg} openModel={isFailure} onClose={() => setIsFailure(false)} />, document.getElementById("failure-alert") as HTMLElement)}
    </Box>
  );
};

export default NetworkPage;
