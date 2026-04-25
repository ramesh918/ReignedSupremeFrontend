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
  _id: string;
};

const ListMonthlyGoals = () => {
  const { id } = useParams();
  const [openAddMonthlyGoal, setOpenAddMonthlyGoal] = useState(false);
  const [openDeleteMonthlyGoal, setOpenDeleteMonthlyGoal] = useState(false);
  const navigate = useNavigate();
  const [isFailure, setIsFailure] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSuccessful, setIsSuccessful] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const [openUpdateMonthlyGoal, setOpenUpdateMonthlyGoal] = useState(false);
  const dispatch = useDispatch();
  const [listOfMonthlyGoals, setListOfMonthlyGoals] = useState<monthlyGoalType[]>([]);
  const listGoals = useSelector<RootState, GoalsType>((state) => {
    return{goals: state.goals.goals}
  });

  const [selectedGoal, setSelectedGoal] = useState<string>(
    listGoals.goals[0]._id || "choose"
  );
  const [selectedMonthlyGoal, setSelectedMonthlyGoal] = useState<string>("");
  const [updatedMonthlyGoal, setUpdatedMonthlyGoal] = useState<monthlyGoalType>(
    {
      _id: "2",
      goalId: "b2c3d4e5-f6a7-8901-bcde-f234567890ab",
      title: "Read 12 Books",
      description: "Read one book each month",
      startDate: "2024-01-01T00:00:00Z",
      targetDate: "2024-12-31T00:00:00Z",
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
    const getListOfGoalsFirst = async () => {
      // alert("selected goals:"+id)
      const goalId = id !== "choose" && id !== undefined ? id : selectedGoal;
      setSelectedGoal(goalId);
      getListOfMonthlyGoals(goalId);
    };
    getListOfGoalsFirst();
  }, []);

  const navigateToDailyHabit = (id: string) => {
    dispatch(setActivePage({ activePage: `/habits/choose` }));
    navigate(`/habits/${id}`);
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

  const handleGoalChange = (event: SelectChangeEvent<{ value: string }>) => {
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
        <FormControl sx={{ minWidth: 120 }}>
          <InputLabel
            id="select-choice-label"
            sx={{ color: "#5ad95a", fontWeight: "700" }}
          >
            Goals
          </InputLabel>
          <Select
            labelId="select-choice-label"
            value={selectedGoal}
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
            {listGoals.goals.map((goal) => (
              <MenuItem value={goal._id}>{goal.goal}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <Button
          onClick={handleAddMonthlyGoals}
          sx={{ border: "1px solid white", color: "white" }}
        >
          Add MonthlyGoal
        </Button>
      </div>

      <Note description={monthlyGoalsDescription} />

      <GenericTableNav data={listOfMonthlyGoals} updateFunction={handleUpdateMonthlyGoal} deleteFunction={handleDeleteMonthlyGoal} navFunction = {navigateToDailyHabit}/>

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
              setIsFailure((preState) => {
                return !preState;
              });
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
    </>
  );
};

export default ListMonthlyGoals;
