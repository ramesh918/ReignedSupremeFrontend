import { useEffect, useState } from "react";
import ReactDOM from "react-dom";
import {
  Box, Typography, Paper, IconButton, Tooltip, CircularProgress, Divider,
} from "@mui/material";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { useSelector } from "react-redux";
import ObservationModal from "./ObservationModal";
import DeleteConfirmation from "../alerts/DeleteConfirmation";
import SuccessModel from "../alerts/Success";
import FailureModel from "../alerts/Failure";

interface AuthState { token: null | string; }

export type ObservationCategory =
  | "suffering_comes"
  | "suffering_goes"
  | "happiness_comes"
  | "happiness_goes";

export interface ObservationType {
  _id: string;
  observation: string;
  category: ObservationCategory;
  createdAt: string;
}

export const CATEGORY_CONFIG = [
  {
    key: "suffering_comes" as const,
    emoji: "😟",
    label: "How Suffering Comes",
    color: "#f87171",
    bg: "rgba(248,113,113,0.07)",
    border: "rgba(248,113,113,0.25)",
  },
  {
    key: "suffering_goes" as const,
    emoji: "✨",
    label: "How Suffering Goes",
    color: "#a78bfa",
    bg: "rgba(167,139,250,0.07)",
    border: "rgba(167,139,250,0.25)",
  },
  {
    key: "happiness_comes" as const,
    emoji: "😊",
    label: "How Happiness Comes",
    color: "#4ade80",
    bg: "rgba(74,222,128,0.07)",
    border: "rgba(74,222,128,0.25)",
  },
  {
    key: "happiness_goes" as const,
    emoji: "⚠️",
    label: "How Happiness Goes",
    color: "#fbbf24",
    bg: "rgba(251,191,36,0.07)",
    border: "rgba(251,191,36,0.25)",
  },
];

// The two parent sections — each wraps a Comes + Goes pair
const SECTIONS = [
  {
    key: "suffering",
    label: "Suffering",
    emoji: "😟",
    sectionColor: "#f87171",
    sectionBg: "rgba(248,113,113,0.05)",
    sectionBorder: "rgba(248,113,113,0.18)",
    comes: CATEGORY_CONFIG[0], // suffering_comes
    goes: CATEGORY_CONFIG[1],  // suffering_goes
  },
  {
    key: "happiness",
    label: "Happiness",
    emoji: "😊",
    sectionColor: "#4ade80",
    sectionBg: "rgba(74,222,128,0.05)",
    sectionBorder: "rgba(74,222,128,0.18)",
    comes: CATEGORY_CONFIG[2], // happiness_comes
    goes: CATEGORY_CONFIG[3],  // happiness_goes
  },
];

// ── Observation card ──────────────────────────────────────────────
const ObsCard = ({
  obs,
  accentColor,
  borderColor,
  onEdit,
  onDelete,
}: {
  obs: ObservationType;
  accentColor: string;
  borderColor: string;
  onEdit: () => void;
  onDelete: () => void;
}) => (
  <Paper
    sx={{
      backgroundColor: "#0d0835",
      border: "1px solid rgba(255,255,255,0.06)",
      borderRadius: 1.5,
      p: "10px 12px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
      gap: 1,
      transition: "border-color 0.2s",
      "&:hover": { borderColor: borderColor },
      "&:hover .obs-actions": { opacity: 1 },
    }}
  >
    <Typography sx={{ color: "rgba(255,255,255,0.85)", fontSize: 13, flex: 1, lineHeight: 1.55 }}>
      {obs.observation}
    </Typography>
    <Box className="obs-actions" sx={{ display: "flex", flexShrink: 0, opacity: 0, transition: "opacity 0.15s" }}>
      <Tooltip title="Edit">
        <IconButton size="small" onClick={onEdit}
          sx={{ color: "rgba(255,255,255,0.3)", "&:hover": { color: accentColor }, p: 0.4 }}>
          <EditIcon sx={{ fontSize: 13 }} />
        </IconButton>
      </Tooltip>
      <Tooltip title="Delete">
        <IconButton size="small" onClick={onDelete}
          sx={{ color: "rgba(255,255,255,0.3)", "&:hover": { color: "#f87171" }, p: 0.4 }}>
          <DeleteIcon sx={{ fontSize: 13 }} />
        </IconButton>
      </Tooltip>
    </Box>
  </Paper>
);

// ── Sub-column (Comes or Goes) ────────────────────────────────────
const SubColumn = ({
  config,
  items,
  onAdd,
  onEdit,
  onDelete,
}: {
  config: typeof CATEGORY_CONFIG[number];
  items: ObservationType[];
  onAdd: () => void;
  onEdit: (obs: ObservationType) => void;
  onDelete: (id: string) => void;
}) => (
  <Box sx={{ flex: 1, minWidth: 0 }}>
    {/* Sub-header */}
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: config.bg,
        border: `1px solid ${config.border}`,
        borderRadius: 1.5,
        px: 1.5,
        py: 1,
        mb: 1.5,
      }}
    >
      <Box>
        <Typography sx={{ color: config.color, fontWeight: 700, fontSize: 13 }}>
          {config.emoji} {config.label}
        </Typography>
        <Typography sx={{ color: "rgba(255,255,255,0.3)", fontSize: 11 }}>
          {items.length} observation{items.length !== 1 ? "s" : ""}
        </Typography>
      </Box>
      <Tooltip title={`Add to "${config.label}"`}>
        <IconButton size="small" onClick={onAdd}
          sx={{ color: config.color, p: 0.4, "&:hover": { backgroundColor: `${config.color}18` } }}>
          <AddCircleOutlineIcon sx={{ fontSize: 19 }} />
        </IconButton>
      </Tooltip>
    </Box>

    {/* Cards */}
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
      {items.length === 0 ? (
        <Box sx={{ border: `1px dashed ${config.border}`, borderRadius: 1.5, p: 2, textAlign: "center" }}>
          <Typography sx={{ color: "rgba(255,255,255,0.2)", fontSize: 12 }}>Nothing here yet</Typography>
        </Box>
      ) : (
        items.map((obs) => (
          <ObsCard
            key={obs._id}
            obs={obs}
            accentColor={config.color}
            borderColor={config.border}
            onEdit={() => onEdit(obs)}
            onDelete={() => onDelete(obs._id)}
          />
        ))
      )}
    </Box>
  </Box>
);

// ── Main component ────────────────────────────────────────────────
const ListObservation = () => {
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>((s) => s.auth.token);
  const [observations, setObservations] = useState<ObservationType[]>([]);
  const [loading, setLoading] = useState(true);
  const [openModal, setOpenModal] = useState(false);
  const [editingObs, setEditingObs] = useState<ObservationType | null>(null);
  const [defaultCategory, setDefaultCategory] = useState<ObservationCategory>("suffering_comes");
  const [deletingId, setDeletingId] = useState("");
  const [openDelete, setOpenDelete] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [isFailure, setIsFailure] = useState(false);
  const [failureMsg, setFailureMsg] = useState("");

  const fetchList = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:3000/observation", {
        headers: { Authorization: `${token}` },
      });
      if (res.ok) setObservations(await res.json());
    } catch { /* silent */ }
    setLoading(false);
  };

  useEffect(() => { fetchList(); }, []);

  const handleAdd = (category: ObservationCategory) => {
    setEditingObs(null);
    setDefaultCategory(category);
    setOpenModal(true);
  };

  const handleEdit = (obs: ObservationType) => {
    setEditingObs(obs);
    setDefaultCategory(obs.category);
    setOpenModal(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      const res = await fetch(`http://localhost:3000/observation/${deletingId}`, {
        method: "DELETE",
        headers: { Authorization: `${token}` },
      });
      if (res.ok) {
        setObservations((prev) => prev.filter((o) => o._id !== deletingId));
        setIsSuccess(true);
        setSuccessMsg("Observation deleted");
      } else {
        setIsFailure(true);
        setFailureMsg("Failed to delete");
      }
    } catch {
      setIsFailure(true);
      setFailureMsg("An error occurred");
    }
    setOpenDelete(false);
  };

  const handleSaved = (obs: ObservationType) => {
    setObservations((prev) => {
      const exists = prev.find((o) => o._id === obs._id);
      return exists ? prev.map((o) => (o._id === obs._id ? obs : o)) : [...prev, obs];
    });
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 6 }}>
        <CircularProgress sx={{ color: "#4ade80" }} />
      </Box>
    );
  }

  return (
    <Box>
      {/* Page header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ color: "#4ade80", fontWeight: 700 }}>Observations</Typography>
        <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 13, mt: 0.5 }}>
          Observe from your own experience to become good. Observe from others' experience to become great.
        </Typography>
      </Box>

      {/* Two stacked sections */}
      <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
        {SECTIONS.map((section) => {
          const comesItems = observations.filter((o) => o.category === section.comes.key);
          const goesItems  = observations.filter((o) => o.category === section.goes.key);

          return (
            <Paper
              key={section.key}
              elevation={0}
              sx={{
                backgroundColor: section.sectionBg,
                border: `1px solid ${section.sectionBorder}`,
                borderRadius: 2.5,
                overflow: "hidden",
              }}
            >
              {/* Section title bar */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  px: 2.5,
                  py: 1.5,
                  borderBottom: `1px solid ${section.sectionBorder}`,
                }}
              >
                <Typography
                  sx={{
                    color: section.sectionColor,
                    fontWeight: 800,
                    fontSize: 16,
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                  }}
                >
                  {section.emoji} {section.label}
                </Typography>
                <Box sx={{ flex: 1, height: "1px", backgroundColor: section.sectionBorder }} />
                <Typography sx={{ color: "rgba(255,255,255,0.25)", fontSize: 12 }}>
                  {comesItems.length + goesItems.length} total
                </Typography>
              </Box>

              {/* Two sub-columns side by side */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 0,
                  "@media (max-width: 700px)": { gridTemplateColumns: "1fr" },
                }}
              >
                {/* Comes */}
                <Box sx={{ p: 2 }}>
                  <SubColumn
                    config={section.comes}
                    items={comesItems}
                    onAdd={() => handleAdd(section.comes.key)}
                    onEdit={handleEdit}
                    onDelete={(id) => { setDeletingId(id); setOpenDelete(true); }}
                  />
                </Box>

                {/* Vertical divider */}
                <Divider
                  orientation="vertical"
                  flexItem
                  sx={{ borderColor: section.sectionBorder, display: { xs: "none", sm: "block" } }}
                />

                {/* Goes */}
                <Box sx={{ p: 2 }}>
                  <SubColumn
                    config={section.goes}
                    items={goesItems}
                    onAdd={() => handleAdd(section.goes.key)}
                    onEdit={handleEdit}
                    onDelete={(id) => { setDeletingId(id); setOpenDelete(true); }}
                  />
                </Box>
              </Box>
            </Paper>
          );
        })}
      </Box>

      {/* Portals */}
      {openModal && ReactDOM.createPortal(
        <ObservationModal
          isOpen={openModal}
          closePopup={() => setOpenModal(false)}
          existingObs={editingObs}
          defaultCategory={defaultCategory}
          onSaved={handleSaved}
          onSuccess={(msg) => { setIsSuccess(true); setSuccessMsg(msg); }}
          onFailure={(msg) => { setIsFailure(true); setFailureMsg(msg); }}
        />,
        document.getElementById("modal") as HTMLElement
      )}

      {openDelete && ReactDOM.createPortal(
        <DeleteConfirmation
          message="Delete this observation?"
          onCancel={() => setOpenDelete(false)}
          onConfirm={handleDeleteConfirm}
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

export default ListObservation;
