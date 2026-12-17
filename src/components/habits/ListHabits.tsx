import Note from "../alerts/Note";

import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
  Chip,
  Box,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";

import ReactDOM from "react-dom";
import UpdateHabitModal from "./UpdateHabit";
import DeleteConfirmation from "../alerts/DeleteConfirmation";
import SuccessModel from "../alerts/Success";
import { useSelector } from "react-redux";
import { WeeklyGoal } from '../../store/weeklyGoalsSlice';
import { useParams, useNavigate } from "react-router-dom";
import AddHabitModal from "./AddHabit";
import FailureModel from "../alerts/Failure";
import { RootState } from "../../store";
import HabitsCardView from "./HabitsCardView";
import ProductivityModal from "./Productivity";
import TodayHabitModal from "./TodayHabits";
// import styles from "../UI/Button.module.css"
const HabitDescription = (
  <p>
    <b>Habit: </b>A habit is something you do regularly without thinking much
    about it, like brushing your teeth every morning.
  </p>
);

interface WeeklyGoalsType {
  weeklyGoals: WeeklyGoal[];
}
interface AuthState {
  token: null | string;
}

interface existingHabit {
  _id: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  weeklyGoalId: string;
  location: string;
  plannedPeriodInMinutes: number;
  isDone: boolean;
  productivity: number;
  seriesId?: string;
}



const ListHabits = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [openAddHabit, setOpenAddHabit] = useState(false);
  const [openProductivity, setOpenProductivity] = useState(false);


 


  const listWeeklyGoals = useSelector<RootState, WeeklyGoalsType>((state) => {
    return { weeklyGoals: state.weeklyGoals.weeklyGoals };
  });
  console.log("listWeeklyGoals_inhabit", listWeeklyGoals.weeklyGoals);
  // Ensure that the initial state is correctly set, even if the array is empty
  const [selectedWeeklyGoal, setSelectedWeeklyGoal] = useState<string>(
    listWeeklyGoals.weeklyGoals.length > 0 ? listWeeklyGoals.weeklyGoals[0]._id : "choose"
  );

  const [openUpdateHabit, setOpenUpdateHabit] = useState(false);
  const [openDeleteHabit, setOpenDeleteHabit] = useState(false);
  const [openDeleteSeries, setOpenDeleteSeries] = useState(false);
  const [deletingSeriesId, setDeletingSeriesId] = useState("");
  const [openTodayHabits,setOpenTodayHabits] =useState(false);
  const [habitId, setHabitId] = useState("");
  const [isFailure, setIsFailure] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [redirectPath, setRedirectPath] = useState("");
  const [isSuccessful, setIsSuccessful] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [isTodayUpdating, setIsTodayUpdating] = useState(false);
  const [seletedDate, setSeletedDate] = useState("2024-07-21")
  

  const [updatedHabit, setUpdatedHabit] = useState<existingHabit>({
    _id: "2",
    weeklyGoalId: "b2c3d4e5-f6a7-8901-bcde-f234567890ab",
    title: "Read 12 Books",
    description: "Read one book each month",
    startTime: "2024-01-01T00:00:00Z",
    endTime: "2024-12-31T00:00:00Z",
    location: "2024-12-31T00:00:00Z",
    plannedPeriodInMinutes: 120,
    isDone: false,
    productivity: 0,
  });
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>(
    (state) => state.auth.token
  );
  const habits:existingHabit[] = [];
  const [listOfHabits, setListOfHabits] = useState<existingHabit[]>(habits);

  useEffect(() => {
    const isDirectNav = !id || id === "choose";
    if (isDirectNav && listWeeklyGoals.weeklyGoals.length === 0) {
      setRedirectPath("/choices");
      setIsFailure(true);
      setErrorMessage("Please visit Choices → Goals → Monthly Goals → Weekly Goals first before accessing Habits.");
      return;
    }
    const weeklyGoalId =
      id !== "choose" && id !== undefined ? id : selectedWeeklyGoal;
    setSelectedWeeklyGoal(weeklyGoalId);
    getList(weeklyGoalId as string);
  }, []);

  const handleCloseDeleteHabit = () => {
    setOpenDeleteHabit(false);
  };

  const handleAddHabits = () => {
    setOpenAddHabit(true);
  };

  const handleProductivity = ():void =>{
    setOpenProductivity(true);
  }
  const handleTodayHabits = ():void =>{
    setOpenTodayHabits(true);
  }

  const listByWeeklyGoalId = async(id: string) =>{

    try {
      const response = await fetch(
        `http://localhost:3000/habits?weeklyGoalId=${id}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `${token}`,
          },
        }
      );
      const data = await response.json();
      if (response.status === 200) {
        console.log(data);

        setListOfHabits(data);
      } else {
        console.log(data);

        setListOfHabits([]);
      }
    } catch (error) {
      console.log(error);
    }

  }

  const getTodayHabits =  async(date:string, preserveOrder = false) => {

    try {
      const response = await fetch(
        `http://localhost:3000/habits/time-range?date=${date}`,
        {
          method: "GET",
          headers: {
            Authorization: `${token}`, // Assuming token is defined
          },
        }
      );
      const dataOfToday = await response.json();
      if (response.status === 201 || response.status === 200) {
        if (preserveOrder) {
          setListOfHabits((prevHabits) => {
            if (prevHabits.length === 0) return dataOfToday;
            const dataMap = new Map<string, existingHabit>(dataOfToday.map((h: existingHabit) => [h._id, h]));
            const ordered = prevHabits
              .filter((h) => dataMap.has(h._id))
              .map((h) => dataMap.get(h._id)!);
            const existingIds = new Set(prevHabits.map((h) => h._id));
            const newHabits = dataOfToday.filter((h: existingHabit) => !existingIds.has(h._id));
            return [...ordered, ...newHabits];
          });
        } else {
          setListOfHabits(dataOfToday);
        }
      }
    } catch (error) {
      console.error("getting today Habits filed", error);
    }
  }

  

  const getList = async (id: string) => {

      if (isTodayUpdating === false) {
        listByWeeklyGoalId(id);
      }
      else{
        getTodayHabits(seletedDate, true)
      }
  };

  const handleCloseAddHabit = () => {
    setOpenAddHabit(false);
  };

  const handleCloseProductivity = () => {
    setOpenProductivity(false);
  }

  const handleCloseUpdatedHabits = () => {
    setOpenUpdateHabit(false);
  };

  const handleCloseTodayHabits = () =>{
    setOpenTodayHabits(false);
  }
  const handleUpdateHabit = (habit: existingHabit) => {
    console.log(habit);
    setOpenUpdateHabit(true);
    setUpdatedHabit(habit);
  };

  const handleSuccess = (status: boolean, message: string) => {
    setIsSuccessful(status);
    setSuccessMessage(message)
  }

  const handleSuccessClose =()=>{
    setIsSuccessful(false)
    setSuccessMessage("")
  }


  const handleFailure = (status: boolean, message: string) => {
    setIsFailure(status)
    setErrorMessage(message)
  };

  const deleteHabit = async () => {
    try {
      const response = await fetch(`http://localhost:3000/habits/${habitId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `${token}`,
        },
      });
      const data = await response.json();
      console.log(data);

      getList(selectedWeeklyGoal);
      handleSuccess(true, "Habit Deleted Successfully")
      
    } catch (error) {
      console.log(error);
    }
  };

  const handleDeleteHabitConfirmation = () => {
    deleteHabit();
    setOpenDeleteHabit(false);
  };

  const deleteHabitSeries = async (seriesId: string) => {
    try {
      const response = await fetch(`http://localhost:3000/habits/series/${seriesId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `${token}`,
        },
      });
      const data = await response.json();
      if (response.ok) {
        getList(selectedWeeklyGoal);
        handleSuccess(true, data.message || "Series deleted successfully");
      } else {
        handleFailure(true, data.message || "Failed to delete series");
      }
    } catch (error) {
      handleFailure(true, "An error occurred while deleting the series");
    }
  };

  const handleDeleteSeriesConfirmation = () => {
    deleteHabitSeries(deletingSeriesId);
    setOpenDeleteSeries(false);
  };


 
  

  const updateTodayHabits = (date: string)=>{

    getTodayHabits(date)
    setIsTodayUpdating(true)
    setSeletedDate(date)
 }

 const handleGetByWeeklyGoalId = ()=>{
  setIsTodayUpdating((prev)=>{
    return !prev
  })
  console.log("listWeeklyGoals", listWeeklyGoals)
  const weeklyGoalId =id !== "choose" && id !== undefined ? id : selectedWeeklyGoal;
  setSelectedWeeklyGoal(weeklyGoalId);
  getList(weeklyGoalId as string);
 }
  const handleDeleteHabit = (id: string) => {
    console.log(id);
    setHabitId(id);
    setOpenDeleteHabit(true);
  };
  const handleWeeklyGoalChange = (
    event: SelectChangeEvent<string>
  ) => {
    const weeklyGoalId = event.target.value as string;
    setSelectedWeeklyGoal(weeklyGoalId);
    getList(weeklyGoalId as string);
  };

 
 
  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel id="select-weeklygoals-label" sx={{ color: "#4ade80", fontWeight: 500, fontSize: "13px" }}>
            Weekly Goal
          </InputLabel>
          <Select
            labelId="select-weeklygoals-label"
            value={selectedWeeklyGoal}
            onChange={handleWeeklyGoalChange}
            label="Weekly Goal"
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
            {listWeeklyGoals.weeklyGoals.map((weeklyGoal) => (
              <MenuItem key={weeklyGoal._id} value={weeklyGoal._id}>{weeklyGoal.title}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <Button
          onClick={handleAddHabits}
          sx={{
            color: "#4ade80",
            border: "1px solid rgba(74,222,128,0.35)",
            fontSize: "13px",
            fontWeight: 500,
            px: 2,
            "&:hover": { border: "1px solid #4ade80", backgroundColor: "rgba(74,222,128,0.08)" },
          }}
        >
          + Add Habit
        </Button>
        <Button
          onClick={handleProductivity}
          sx={{
            color: "rgba(255,255,255,0.7)",
            border: "1px solid rgba(255,255,255,0.15)",
            fontSize: "13px",
            fontWeight: 500,
            px: 2,
            "&:hover": { border: "1px solid rgba(255,255,255,0.35)", backgroundColor: "rgba(255,255,255,0.05)" },
          }}
        >
          Productivity Chart
        </Button>
        <Button
          onClick={handleTodayHabits}
          sx={{
            color: "rgba(255,255,255,0.7)",
            border: "1px solid rgba(255,255,255,0.15)",
            fontSize: "13px",
            fontWeight: 500,
            px: 2,
            "&:hover": { border: "1px solid rgba(255,255,255,0.35)", backgroundColor: "rgba(255,255,255,0.05)" },
          }}
        >
          Today&apos;s Habits
        </Button>
        <Button
          onClick={handleGetByWeeklyGoalId}
          sx={{
            color: "rgba(255,255,255,0.7)",
            border: "1px solid rgba(255,255,255,0.15)",
            fontSize: "13px",
            fontWeight: 500,
            px: 2,
            "&:hover": { border: "1px solid rgba(255,255,255,0.35)", backgroundColor: "rgba(255,255,255,0.05)" },
          }}
        >
          By Weekly Goal
        </Button>
      </div>
      <Note description={HabitDescription} />

      {/* Series bulk-delete panel */}
      {(() => {
        const seriesMap: Record<string, number> = {};
        listOfHabits.forEach((h) => {
          if (h.seriesId) seriesMap[h.seriesId] = (seriesMap[h.seriesId] || 0) + 1;
        });
        const seriesEntries = Object.entries(seriesMap);
        if (seriesEntries.length === 0) return null;
        return (
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1, mb: 1, alignItems: "center" }}>
            <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.5)", mr: 1 }}>
              Recurring series:
            </Typography>
            {seriesEntries.map(([sid, count]) => (
              <Chip
                key={sid}
                label={`Series …${sid.slice(-6)} (${count} habits)`}
                onDelete={() => { setDeletingSeriesId(sid); setOpenDeleteSeries(true); }}
                size="small"
                sx={{
                  backgroundColor: "rgba(239,68,68,0.15)",
                  color: "#f87171",
                  border: "1px solid rgba(239,68,68,0.3)",
                  "& .MuiChip-deleteIcon": { color: "#f87171" },
                }}
              />
            ))}
          </Box>
        );
      })()}

      <HabitsCardView data={listOfHabits} updateFunction={handleUpdateHabit} deleteFunction={handleDeleteHabit}/>

      {openAddHabit &&
        ReactDOM.createPortal(
          <AddHabitModal
            isAddHabitOpen={openAddHabit}
            closePopup={handleCloseAddHabit}
            getList={getList}
            weeklyGoalId={selectedWeeklyGoal}
            onSuccess={handleSuccess}
            onFailure={handleFailure}
          />,
          document.getElementById("modal") as HTMLElement
        )}

{openProductivity &&
        ReactDOM.createPortal(
          <ProductivityModal
            isProductivityOpen={openProductivity}
            closePopup={handleCloseProductivity}
            getList={listOfHabits}
          />,
          document.getElementById("modal") as HTMLElement
        )}

      {openUpdateHabit &&
        ReactDOM.createPortal(
          <UpdateHabitModal
            isUpdateHabitOpen={openUpdateHabit}
            closePopup={handleCloseUpdatedHabits}
            getList={getList}
            existingHabit={updatedHabit}
            onSuccess={handleSuccess}
            onFailure={handleFailure}
          />,
          document.getElementById("modal") as HTMLElement
        )}




{openTodayHabits &&
        ReactDOM.createPortal(
          <TodayHabitModal
            isTodayHabitOpen={openTodayHabits}
            closePopup={handleCloseTodayHabits}
            todayHabits={updateTodayHabits}
          />,
          document.getElementById("modal") as HTMLElement
        )}

      {openDeleteHabit &&
        ReactDOM.createPortal(
          <DeleteConfirmation
            message="Are you sure you want to delete?"
            onCancel={handleCloseDeleteHabit}
            onConfirm={handleDeleteHabitConfirmation}
          />,
          document.getElementById("alert") as HTMLElement
        )}

      {openDeleteSeries &&
        ReactDOM.createPortal(
          <DeleteConfirmation
            message={`Delete entire series? This will remove ALL habits in this recurring batch.`}
            onCancel={() => setOpenDeleteSeries(false)}
            onConfirm={handleDeleteSeriesConfirmation}
          />,
          document.getElementById("alert") as HTMLElement
        )}

{isSuccessful &&
        ReactDOM.createPortal(
          <SuccessModel message={successMessage} isOpen={isSuccessful} onClose={handleSuccessClose} />,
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
    </>
  );
};

export default ListHabits;
