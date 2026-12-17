import { useState, useEffect } from "react";
import ReactDOM from "react-dom";
import Note from "../alerts/Note";
import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
} from "@mui/material";
import { useSelector, useDispatch } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";
import AddWeeklyGoalModal from "./AddWeeklyGoal";
import { MonthlyGoal } from "../../store/monthlyGoalsSlice";
import DeleteConfirmation from "../alerts/DeleteConfirmation";
import SuccessModel from "../alerts/Success";
import UpdateWeeklyGoalModal from "./UpdateWeeklyGoal";
import { setActivePage } from "../../store/activePageSlice";
import { setWeeklyGoals } from "../../store/weeklyGoalsSlice";
import FailureModel from "../alerts/Failure";
import { RootState } from "../../store/index";
import GenericTableNav from "../UI/GenericTableNav";
import AddRecurringHabitModal from "./AddRecurringHabitModal";
import ThisWeekModal from "./ThisWeekModel";

// ✅ NEW: import React Query hooks
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const weeklyGoalsDescription = (
  <p>
    <b>WeeklyGoal: </b> A specific measurable objective set to be achieved
    within one week to focus efforts and track progress
  </p>
);

interface AuthState {
  token: null | string;
}

interface MonthlyGoalsType {
  monthlyGoals: MonthlyGoal[];
}

type weeklyGoalType = {
  title: string;
  description: string;
  startDate: string;
  targetDate: string;
  monthlyGoalId: string;
  status: string;
  _id: string;
  productivity: string;
};

// ✅ moved API calls outside component
const fetchWeeklyGoals = async (id: string, token: string): Promise<weeklyGoalType[]> => {
  const res = await fetch(
    `http://localhost:3000/weeklyGoals?monthlyGoalId=${id}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `${token}`,
      },
    }
  );
  if (!res.ok) throw new Error("Failed to fetch weekly goals");
  return res.json();
};

const deleteWeeklyGoalApi = async ({
  id,
  token,
}: {
  id: string;
  token: string;
}) => {
  const res = await fetch(`http://localhost:3000/weeklyGoals/${id}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `${token}`,
    },
  });
  if (!res.ok) throw new Error("Failed to delete weekly goal");
  return res.json();
};

const ListWeeklyGoals = () => {
  const { id: urlMonthlyGoalId } = useParams();
  const [openAddWeeklyGoal, setOpenAddWeeklyGoal] = useState(false);
  const [openDeleteWeeklyGoal, setOpenDeleteWeeklyGoal] = useState(false);
  const navigate = useNavigate();
  const [isFailure, setIsFailure] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [redirectPath, setRedirectPath] = useState("");
  const [isSuccessful, setIsSuccessful] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const [openUpdateWeeklyGoal, setOpenUpdateWeeklyGoal] = useState(false);
  const dispatch = useDispatch();

  const listMonthlyGoals = useSelector<RootState, MonthlyGoalsType>((state) => {
    return { monthlyGoals: state.monthlyGoals.monthlyGoals };
  });

  // Initialise from URL param when navigating from Monthly Goals page
  const [selectedMonthlyGoal, setSelectedMonthlyGoal] = useState<string>(
    (urlMonthlyGoalId && urlMonthlyGoalId !== "choose")
      ? urlMonthlyGoalId
      : listMonthlyGoals.monthlyGoals[0]?._id || "choose"
  );

  const [openRecurringHabitModal, setOpenRecurringHabitModal] = useState(false);
  const [openThisWeekModal, setOpenThisWeekModal] = useState(false);

  const [selectedWeeklyGoal, setSelectedWeeklyGoal] = useState<string>("");
  const [updatedWeeklyGoal, setUpdatedWeeklyGoal] = useState<weeklyGoalType>({
    _id: "2",
    monthlyGoalId: "b2c3d4e5-f6a7-8901-bcde-f234567890ab",
    title: "Read 12 Books",
    description: "Read one book each month",
    startDate: "2024-01-01T00:00:00Z",
    targetDate: "2024-12-31T00:00:00Z",
    status: "Done",
    productivity: "0%",
  });

  const token = useSelector<{ auth: AuthState }, AuthState["token"]>(
    (state) => state.auth.token
  );

  // ✅ TanStack Query setup
  const queryClient = useQueryClient();

  const {
    data: listOfWeeklyGoals = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["weeklyGoals", selectedMonthlyGoal],
    queryFn: () => fetchWeeklyGoals(selectedMonthlyGoal, token ?? ""),
    enabled: !!selectedMonthlyGoal && selectedMonthlyGoal !== "choose",
  });

  useEffect(() => {
    const isDirectNav = !urlMonthlyGoalId || urlMonthlyGoalId === "choose";
    if (isDirectNav && listMonthlyGoals.monthlyGoals.length === 0) {
      setRedirectPath("/choices");
      setIsFailure(true);
      setErrorMessage("Please visit Choices → Goals → Monthly Goals first before accessing Weekly Goals.");
    }
  }, []);

  useEffect(() => {
    if (listOfWeeklyGoals.length > 0) {
      dispatch(setWeeklyGoals({ weeklyGoals: listOfWeeklyGoals }));
    }
  }, [listOfWeeklyGoals]);

  const deleteMutation = useMutation({
    mutationFn: ({ id }: { id: string }) =>
      deleteWeeklyGoalApi({ id, token: token ?? "" }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["weeklyGoals", selectedMonthlyGoal],
      });
      handleSuccess(true, "WeeklyGoal Deleted Successfully");
    },
    onError: (error: any) => {
      handleFailure(true, error.message || "Failed to delete");
    },
  });

  // ✅ removed useEffect + manual fetch

  const navigateToDailyHabit = (id: string) => {
    dispatch(setActivePage({ activePage: `/habits/choose` }));
    navigate(`/habits/${id}`);
  };

  const handleUpdateWeeklyGoal = (monthlyGoal: weeklyGoalType) => {
    setOpenUpdateWeeklyGoal(true);
    setUpdatedWeeklyGoal(monthlyGoal);
  };

  const handleDeleteWeeklyGoal = (monthlyGoalId: string) => {
    setSelectedWeeklyGoal(monthlyGoalId);
    setOpenDeleteWeeklyGoal(true);
  };

  const handleAddWeeklyGoals = () => {
    setOpenAddWeeklyGoal(true);
  };

  const handleGoalChange = (event: SelectChangeEvent) => {
    const goal = event.target.value as string;
    setSelectedMonthlyGoal(goal);
    // ✅ Query will auto refetch when key changes
  };

  const handleDeleteWeeklyGoalConfirmation = () => {
    deleteMutation.mutate({ id: selectedWeeklyGoal });
    setOpenDeleteWeeklyGoal(false);
  };

  const handleSuccess = (status: boolean, message: string) => {
    setIsSuccessful(status);
    setSuccessMessage(message);
  };

  const handleSuccessClose = () => {
    setIsSuccessful(false);
    setSuccessMessage("");
  };

  const handleFailure = (status: boolean, message: string) => {
    setIsFailure(status);
    setErrorMessage(message);
  };

  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel
            id="select-choice-label"
            sx={{ color: "#4ade80", fontWeight: 500, fontSize: "13px" }}
          >
            Monthly Goal
          </InputLabel>
          <Select
            labelId="select-choice-label"
            value={selectedMonthlyGoal}
            onChange={handleGoalChange}
            label="Monthly Goal"
            sx={{
              color: "white",
              height: "38px",
              fontSize: "13px",
              "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.2)" },
              "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.4)" },
              "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#4ade80" },
              "& .MuiSvgIcon-root": { color: "rgba(255,255,255,0.5)" },
            }}
          >
            {listMonthlyGoals.monthlyGoals.map((monthlyGoal) => (
              <MenuItem key={monthlyGoal._id} value={monthlyGoal._id}>
                {monthlyGoal.title}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <Button
          onClick={handleAddWeeklyGoals}
          sx={{
            color: "#4ade80",
            border: "1px solid rgba(74,222,128,0.35)",
            fontSize: "13px",
            fontWeight: 500,
            px: 2,
            "&:hover": { border: "1px solid #4ade80", backgroundColor: "rgba(74,222,128,0.08)" },
          }}
        >
          + Add Weekly Goal
        </Button>
        <Button
          onClick={() => setOpenRecurringHabitModal(true)}
          sx={{
            color: "rgba(255,255,255,0.7)",
            border: "1px solid rgba(255,255,255,0.15)",
            fontSize: "13px",
            fontWeight: 500,
            px: 2,
            "&:hover": { border: "1px solid rgba(255,255,255,0.35)", backgroundColor: "rgba(255,255,255,0.05)" },
          }}
        >
          Recurring Habits
        </Button>
        <Button
          onClick={() => setOpenThisWeekModal(true)}
          sx={{
            color: "rgba(255,255,255,0.7)",
            border: "1px solid rgba(255,255,255,0.15)",
            fontSize: "13px",
            fontWeight: 500,
            px: 2,
            "&:hover": { border: "1px solid rgba(255,255,255,0.35)", backgroundColor: "rgba(255,255,255,0.05)" },
          }}
        >
          This Week
        </Button>
      </div>

      <Note description={weeklyGoalsDescription} />

      {/* ✅ Show loading / error states */}
      {isLoading && <p>Loading weekly goals...</p>}
      {isError && <p>Failed to load weekly goals</p>}

      {!isLoading && !isError && (
        <GenericTableNav
          data={listOfWeeklyGoals}
          updateFunction={handleUpdateWeeklyGoal}
          deleteFunction={handleDeleteWeeklyGoal}
          navFunction={navigateToDailyHabit}
        />
      )}

      {/* ✅ Keep modals same, no change */}
      {openAddWeeklyGoal &&
        ReactDOM.createPortal(
          <AddWeeklyGoalModal
            isAddWeeklyGoalOpen={openAddWeeklyGoal}
            closePopup={() => setOpenAddWeeklyGoal(false)}
            getList={() =>
              queryClient.invalidateQueries({
                queryKey: ["weeklyGoals", selectedMonthlyGoal],
              })
            }
            listOfMonthlyGoals={listMonthlyGoals.monthlyGoals}
            monthlyGoalId={selectedMonthlyGoal}
            onSuccess={handleSuccess}
            onFailure={handleFailure}
          />,
          document.getElementById("modal") as HTMLElement
        )}

      {openDeleteWeeklyGoal &&
        ReactDOM.createPortal(
          <DeleteConfirmation
            message="Are you sure you want to delete?"
            onCancel={() => setOpenDeleteWeeklyGoal(false)}
            onConfirm={handleDeleteWeeklyGoalConfirmation}
          />,
          document.getElementById("alert") as HTMLElement
        )}

      {isSuccessful &&
        ReactDOM.createPortal(
          <SuccessModel
            message={successMessage}
            isOpen={isSuccessful}
            onClose={handleSuccessClose}
          />,
          document.getElementById("success-alert") as HTMLElement
        )}

      {isFailure &&
        ReactDOM.createPortal(
          <FailureModel
            message={errorMessage}
            openModel={isFailure}
            onClose={() => {
              setIsFailure(false);
              if (redirectPath) navigate(redirectPath);
            }}
          />,
          document.getElementById("failure-alert") as HTMLElement
        )}

      {openUpdateWeeklyGoal &&
        ReactDOM.createPortal(
          <UpdateWeeklyGoalModal
            isUpdateWeeklyGoalOpen={openUpdateWeeklyGoal}
            closePopup={() => setOpenUpdateWeeklyGoal(false)}
            getList={() =>
              queryClient.invalidateQueries({
                queryKey: ["weeklyGoals", selectedMonthlyGoal],
              })
            }
            existingWeeklyGoal={updatedWeeklyGoal}
            onSuccess={handleSuccess}
            onFailure={handleFailure}
          />,
          document.getElementById("modal") as HTMLElement
        )}

      {openRecurringHabitModal &&
        ReactDOM.createPortal(
          <AddRecurringHabitModal
            isOpen={openRecurringHabitModal}
            closePopup={() => setOpenRecurringHabitModal(false)}
            weeklyGoals={listOfWeeklyGoals as weeklyGoalType[]}
            onSuccess={handleSuccess}
            onFailure={handleFailure}
          />,
          document.getElementById("modal") as HTMLElement
        )}

      {openThisWeekModal &&
        ReactDOM.createPortal(
          <ThisWeekModal
            isOpen={openThisWeekModal}
            closePopup={() => setOpenThisWeekModal(false)}
          />,
          document.getElementById("modal") as HTMLElement
        )}
    </>
  );
};

export default ListWeeklyGoals;
