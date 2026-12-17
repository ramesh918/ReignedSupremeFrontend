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
import AddMonthlyGoalModal from "./AddMonthlyGoal";
import { Goal } from "../../store/goalsSlice";
import DeleteConfirmation from "../alerts/DeleteConfirmation";
import SuccessModel from "../alerts/Success";
import UpdateMonthlyGoalModal from "./UpdateMonthlyGoal";
import { setActivePage } from "../../store/activePageSlice";
import { setMonthlyGoals } from "../../store/monthlyGoalsSlice";
import FailureModel from "../alerts/Failure";
import { RootState } from "../../store/index";
import GenericTableNav from "../UI/GenericTableNav";
import AddRecurringHabitModal from "./AddRecurringHabitModal";
import NextMonthPlanModal from "./NextMonthPlanModal";
const monthlyGoalsDescription = (
  <p>
    <b>MonthlyGoal: </b> A specific measurable objective set to be achieved
    within one month to focus efforts and track progress
  </p>
);

interface AuthState {
  token: null | string;
}

interface GoalsType {
  goals: Goal[];
}
type monthlyGoalType = {
  title: string;
  description: string;
  startDate: string;
  targetDate: string;
  goalId: string;
  status: string;
  _id: string;
  productivity: string;
};

const ListMonthlyGoals = () => {
  const { id } = useParams();
  const [openAddMonthlyGoal, setOpenAddMonthlyGoal] = useState(false);
  const [openDeleteMonthlyGoal, setOpenDeleteMonthlyGoal] = useState(false);
  const navigate = useNavigate();
  const [isFailure, setIsFailure] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [redirectPath, setRedirectPath] = useState("");
  const [isSuccessful, setIsSuccessful] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const [openUpdateMonthlyGoal, setOpenUpdateMonthlyGoal] = useState(false);
  const dispatch = useDispatch();
  const [listOfMonthlyGoals, setListOfMonthlyGoals] = useState<monthlyGoalType[]>([]);
  const listGoals = useSelector<RootState, GoalsType>((state) => {
    return{goals: state.goals.goals}
  });

  const [selectedGoal, setSelectedGoal] = useState<string>(
    listGoals.goals[0]?._id || "choose"
  );


  const [openRecurringHabitModal, setOpenRecurringHabitModal] = useState(false);
  const [openNextMonthPlan, setOpenNextMonthPlan] = useState(false);

  const handleCloseRecurringHabitModal = () => {
    setOpenRecurringHabitModal(false);
  };

  const handleCloseNextMonthPlan = () => {
    setOpenNextMonthPlan(false);
  };


  const [selectedMonthlyGoal, setSelectedMonthlyGoal] = useState<string>("");
  const [updatedMonthlyGoal, setUpdatedMonthlyGoal] = useState<monthlyGoalType>(
    {
      _id: "2",
      goalId: "b2c3d4e5-f6a7-8901-bcde-f234567890ab",
      title: "Read 12 Books",
      description: "Read one book each month",
      startDate: "2024-01-01T00:00:00Z",
      targetDate: "2024-12-31T00:00:00Z",
      status: "Done",
      productivity: "0%",
    }
  );
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>(
    (state) => state.auth.token
  );

  const getListOfMonthlyGoals = async (id: string) => {
    try {
      const response = await fetch(
        `http://localhost:3000/monthlyGoals?goalId=${id}`,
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
        setListOfMonthlyGoals(data);
        dispatch(setMonthlyGoals({ monthlyGoals: data }));
      } else {
        console.log(data);
      }
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    if (listGoals.goals.length === 0) {
      setRedirectPath("/choices");
      setIsFailure(true);
      setErrorMessage("Please visit Choices → Goals first before accessing Monthly Goals.");
      return;
    }
    const getListOfGoalsFirst = async () => {
      const goalId = id !== "choose" && id !== undefined ? id : selectedGoal;
      setSelectedGoal(goalId);
      getListOfMonthlyGoals(goalId);
    };
    getListOfGoalsFirst();
  }, []);

  const navigateToWeekly = (id: string) => {
    dispatch(setActivePage({ activePage: `/weeklyGoals/choose` }));
    navigate(`/weeklyGoals/${id}`);
  };

  const handleUpdateMonthlyGoal = (goal: monthlyGoalType) => {
    console.log(goal);
    setOpenUpdateMonthlyGoal(true);
    setUpdatedMonthlyGoal(goal);
  };

  const handleDeleteMonthlyGoal = (goalId: string) => {
    console.log(goalId);
    setSelectedMonthlyGoal(goalId);
    setOpenDeleteMonthlyGoal(true);
  };

  const handleAddMonthlyGoals = () => {
    setOpenAddMonthlyGoal(true);
  };

  const handleCloseUpdateMonthlyGoals = () => {
    setOpenUpdateMonthlyGoal(false);
  };

  const handleCloseAddMonthlyGoals = () => {
    setOpenAddMonthlyGoal(false);
  };

  const handleGoalChange = (event: SelectChangeEvent<string>) => {
    const goal = event.target.value as string;
    setSelectedGoal(goal);
    getListOfMonthlyGoals(goal);
  };

  const handleCloseDeleteMonthlyGoal = () => {
    setOpenDeleteMonthlyGoal(false);
  };

  const deleteMonthlyGoal = async () => {
    try {
      const response = await fetch(
        `http://localhost:3000/monthlyGoals/${selectedMonthlyGoal}`,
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
      getListOfMonthlyGoals(selectedGoal);
      handleSuccess(true, "MonthlyGoal Deleted Successfully");
    } catch (error) {
      console.log(error);
    }
  };

  const handleDeleteMonthlyGoalConfirmation = () => {
    deleteMonthlyGoal();
    setOpenDeleteMonthlyGoal(false);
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
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel
            id="select-choice-label"
            sx={{ color: "#4ade80", fontWeight: 500, fontSize: "13px" }}
          >
            Goal
          </InputLabel>
          <Select
            labelId="select-choice-label"
            value={selectedGoal}
            onChange={handleGoalChange}
            label="Goal"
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
            {listGoals.goals.map((goal) => (
              <MenuItem value={goal._id}>{goal.goal}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <Button
          onClick={handleAddMonthlyGoals}
          sx={{
            color: "#4ade80",
            border: "1px solid rgba(74,222,128,0.35)",
            fontSize: "13px",
            fontWeight: 500,
            px: 2,
            "&:hover": { border: "1px solid #4ade80", backgroundColor: "rgba(74,222,128,0.08)" },
          }}
        >
          + Add Monthly Goal
        </Button>
        <Button
          onClick={() => setOpenNextMonthPlan(true)}
          sx={{
            color: "rgba(255,255,255,0.7)",
            border: "1px solid rgba(255,255,255,0.15)",
            fontSize: "13px",
            fontWeight: 500,
            px: 2,
            "&:hover": { border: "1px solid rgba(255,255,255,0.35)", backgroundColor: "rgba(255,255,255,0.05)" },
          }}
        >
          📅 Next Month Plan
        </Button>
      </div>

      <Note description={monthlyGoalsDescription} />

      <GenericTableNav data={listOfMonthlyGoals} updateFunction={handleUpdateMonthlyGoal} deleteFunction={handleDeleteMonthlyGoal} navFunction = {navigateToWeekly}/>

      {openAddMonthlyGoal &&
        ReactDOM.createPortal(
          <AddMonthlyGoalModal
            isAddMonthlyGoalOpen={openAddMonthlyGoal}
            closePopup={handleCloseAddMonthlyGoals}
            getList={getListOfMonthlyGoals}
            listOfGoals={listGoals.goals}
            goalId={selectedGoal}
            onSuccess={handleSuccess}
            onFailure={handleFailure}
          />,
          document.getElementById("modal") as HTMLElement
        )}

      {openDeleteMonthlyGoal &&
        ReactDOM.createPortal(
          <DeleteConfirmation
            message="Are you sure you want to delete?"
            onCancel={handleCloseDeleteMonthlyGoal}
            onConfirm={handleDeleteMonthlyGoalConfirmation}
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

      {openUpdateMonthlyGoal &&
        ReactDOM.createPortal(
          <UpdateMonthlyGoalModal
            isUpdateMonthlyGoalOpen={openUpdateMonthlyGoal}
            closePopup={handleCloseUpdateMonthlyGoals}
            getList={getListOfMonthlyGoals}
            existingMonthlyGoal={updatedMonthlyGoal}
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
            monthlyGoals={listOfMonthlyGoals}
            onSuccess={handleSuccess}
            onFailure={handleFailure}
          />,
          document.getElementById("modal") as HTMLElement
        )}

      {openNextMonthPlan &&
        ReactDOM.createPortal(
          <NextMonthPlanModal
            isOpen={openNextMonthPlan}
            closePopup={handleCloseNextMonthPlan}
            monthlyGoals={listOfMonthlyGoals}
            onSuccess={handleSuccess}
            onFailure={handleFailure}
            onPlanCreated={() => getListOfMonthlyGoals(selectedGoal)}
          />,
          document.getElementById("modal") as HTMLElement
        )}
    </>
  );
};

export default ListMonthlyGoals;
