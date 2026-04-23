import { useEffect, useState } from "react";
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
};

const ListWeeklyGoals = () => {
  const { id } = useParams();
  const [openAddWeeklyGoal, setOpenAddWeeklyGoal] = useState(false);
  const [openDeleteWeeklyGoal, setOpenDeleteWeeklyGoal] = useState(false);
  const navigate = useNavigate();
  const [isFailure, setIsFailure] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSuccessful, setIsSuccessful] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const [openUpdateWeeklyGoal, setOpenUpdateWeeklyGoal] = useState(false);
  const dispatch = useDispatch();
  const [listOfWeeklyGoals, setListOfWeeklyGoals] = useState<weeklyGoalType[]>([]);
  const listMonthlyGoals = useSelector<RootState, MonthlyGoalsType>((state) => {
    return{monthlyGoals: state.monthlyGoals.monthlyGoals}
  });

  const [selectedMonthlyGoal, setSelectedMonthlyGoal] = useState<string>(
    listMonthlyGoals.monthlyGoals[0]._id || "choose"
  );


  const [openRecurringHabitModal, setOpenRecurringHabitModal] = useState(false);
  const [openThisWeekModal, setOpenThisWeekModal] = useState(false)

  const handleOpenRecurringHabitModal = () => {
    setOpenRecurringHabitModal(true);
  };

  const handleOpenThisWeekModal = ()=>{
    setOpenThisWeekModal(true);
  }

  const handleCloseRecurringHabitModal = () => {
    setOpenRecurringHabitModal(false);
  };

  const handleCloseThisWeekModal = () => {
    setOpenThisWeekModal(false);
  };


  const [selectedWeeklyGoal, setSelectedWeeklyGoal] = useState<string>("");
  const [updatedWeeklyGoal, setUpdatedWeeklyGoal] = useState<weeklyGoalType>(
    {
      _id: "2",
      monthlyGoalId: "b2c3d4e5-f6a7-8901-bcde-f234567890ab",
      title: "Read 12 Books",
      description: "Read one book each month",
      startDate: "2024-01-01T00:00:00Z",
      targetDate: "2024-12-31T00:00:00Z",
      status: "Done"
    }
  );
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>(
    (state) => state.auth.token
  );

  const getlistOfWeeklyGoals = async (id: string) => {
    try {
      const response = await fetch(
        `http://localhost:3000/weeklyGoals?monthlyGoalId=${id}`,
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
        setListOfWeeklyGoals(data);
        dispatch(setWeeklyGoals({ weeklyGoals: data }));
      } else {
        console.log(data);
      }
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    const getListOfMonthlyGoalsFirst = async () => {
      // alert("selected goals:"+id)
      const monthlyGoalId = id !== "choose" && id !== undefined ? id : selectedMonthlyGoal;
      setSelectedMonthlyGoal(monthlyGoalId);
      getlistOfWeeklyGoals(monthlyGoalId);
    };
    getListOfMonthlyGoalsFirst();
  }, []);

  const navigateToDailyHabit = (id: string) => {
    dispatch(setActivePage({ activePage: `/habits/choose` }));
    navigate(`/habits/${id}`);
  };

  const handleUpdateWeeklyGoal = (monthlyGoal: weeklyGoalType) => {
    console.log(monthlyGoal);
    setOpenUpdateWeeklyGoal(true);
    setUpdatedWeeklyGoal(monthlyGoal);
  };

  const handleDeleteWeeklyGoal = (monthlyGoalId: string) => {
    console.log(monthlyGoalId);
    setSelectedWeeklyGoal(monthlyGoalId);
    setOpenDeleteWeeklyGoal(true);
  };

  const handleAddWeeklyGoals = () => {
    setOpenAddWeeklyGoal(true);
  };

  const handleCloseUpdateWeeklyGoals = () => {
    setOpenUpdateWeeklyGoal(false);
  };

  const handleCloseAddWeeklyGoals = () => {
    setOpenAddWeeklyGoal(false);
  };

  const handleGoalChange = (event: SelectChangeEvent<{ value: string }>) => {
    const goal = event.target.value as string;
    setSelectedMonthlyGoal(goal);
    getlistOfWeeklyGoals(goal);
  };

  const handleCloseDeleteWeeklyGoal = () => {
    setOpenDeleteWeeklyGoal(false);
  };

  const deleteWeeklyGoal = async () => {
    try {
      const response = await fetch(
        `http://localhost:3000/weeklyGoals/${selectedWeeklyGoal}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `${token}`,
          },
        }
      );
      const data = await response.json();
      console.log(data);
      getlistOfWeeklyGoals(selectedMonthlyGoal);
      handleSuccess(true, "WeeklyGoal Deleted Successfully");
    } catch (error) {
      console.log(error);
    }
  };

  const handleDeleteWeeklyGoalConfirmation = () => {
    deleteWeeklyGoal();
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
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <FormControl sx={{ minWidth: 120 }}>
          <InputLabel
            id="select-choice-label"
            sx={{ color: "#5ad95a", fontWeight: "700" }}
          >
            Monthly Goals
          </InputLabel>
          <Select
            labelId="select-choice-label"
            value={selectedMonthlyGoal}
            onChange={handleGoalChange}
            label="Goal"
            sx={{
              borderLeft: "1px solid white",
              borderRight: "1px solid white",
              borderBottom: "1px solid white",
              color: "white",
              width: "100%",
              height: "40px",
            }}
          >
            {listMonthlyGoals.monthlyGoals.map((monthlyGoal) => (
              <MenuItem value={monthlyGoal._id}>{monthlyGoal.title}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <Button
          onClick={handleAddWeeklyGoals}
          sx={{ border: "1px solid white", color: "white" }}
        >
          Add WeeklyGoal
        </Button>

        <Button
          onClick={handleOpenRecurringHabitModal}
          sx={{ border: "1px solid white", color: "white" }}
        >
          Create Recurring Habits
        </Button>

        <Button
          onClick={handleOpenThisWeekModal}
          sx={{ border: "1px solid white", color: "white" }}
        >
          This Week
        </Button>
      </div>

      <Note description={weeklyGoalsDescription} />

      <GenericTableNav data={listOfWeeklyGoals} updateFunction={handleUpdateWeeklyGoal} deleteFunction={handleDeleteWeeklyGoal} navFunction = {navigateToDailyHabit}/>

      {openAddWeeklyGoal &&
        ReactDOM.createPortal(
          <AddWeeklyGoalModal
            isAddWeeklyGoalOpen={openAddWeeklyGoal}
            closePopup={handleCloseAddWeeklyGoals}
            getList={getlistOfWeeklyGoals}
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
            onCancel={handleCloseDeleteWeeklyGoal}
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
              setIsFailure((preState) => {
                return !preState;
              });
            }}
          />,
          document.getElementById("failure-alert") as HTMLElement
        )}

      {openUpdateWeeklyGoal &&
        ReactDOM.createPortal(
          <UpdateWeeklyGoalModal
            isUpdateWeeklyGoalOpen={openUpdateWeeklyGoal}
            closePopup={handleCloseUpdateWeeklyGoals}
            getList={getlistOfWeeklyGoals}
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
            closePopup={handleCloseRecurringHabitModal}
            weeklyGoals={listOfWeeklyGoals}
            onSuccess={handleSuccess}
            onFailure={handleFailure}
          />,
          document.getElementById("modal") as HTMLElement
        )}

{openThisWeekModal &&
        ReactDOM.createPortal(
          <ThisWeekModal
            isOpen={openThisWeekModal}
            closePopup={handleCloseThisWeekModal}
          />,
          document.getElementById("modal") as HTMLElement
        )}
        
    </>
  );
};

export default ListWeeklyGoals;
