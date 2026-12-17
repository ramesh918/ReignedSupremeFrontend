import Note from "../alerts/Note";
import { Choice } from "../../store/choiceSlice";
import { useParams, useNavigate } from "react-router-dom";
import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useSelector,useDispatch } from "react-redux";
import AddGoalModal from "./AddGoal";
import ReactDOM from "react-dom";
import UpdateGoalModal from "./UpdateGoal";
import DeleteConfirmation from "../alerts/DeleteConfirmation";
import SuccessModel from "../alerts/Success";
import { setActivePage } from "../../store/activePageSlice";
import FailureModel from "../alerts/Failure";
import { RootState } from "../../store";
import GenericTableNav from "../UI/GenericTableNav";
import { setGoals } from "../../store/goalsSlice";
import InitPlanModal from "./InitPlanModal";
import ViewPlanModal from "./ViewPlanModal";
const goalDescription = (
  <p>
    <b>Goal: </b>A goal is a specific desired outcome you aim to accomplish
    within a set timeframe.
  </p>
);

interface ChoicesType {
  choices: Choice[];
}
interface AuthState {
  token: null | string;
}

interface ExistingGoal {
  _id: string;
  goal: string;
  description: string;
  startDate: string;
  targetDate: string;
  choiceId: string;
  status: string;
  productivity: string;
}

const ListGoals = () => {
  const { id } = useParams();
  const [openAddGoal, setOpenAddGoal] = useState(false);
  const [openInitPlan, setOpenInitPlan] = useState(false);
  const [openViewPlan, setOpenViewPlan] = useState(false);
  const [planGoalId, setPlanGoalId] = useState("");
  const [isFailure, setIsFailure] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [redirectPath, setRedirectPath] = useState("");

  const listChoices = useSelector<RootState, ChoicesType>(
    (state) => {return {choices: state.choices.choices}}
  );
  const [selectedChoice, setSelectedChoice] = useState<string>(
    listChoices.choices[0]?._id ?? ""
  );
  const [openUpdateGoal, setOpenUpdateGoal] = useState(false);
  const [openDeleteGoal, setopenDeleteGoal] = useState(false);
  const [goalId, setGoalId] = useState("");
  const [isSuccessful, setIsSuccessful] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  
  const navigate = useNavigate();
  const [updatedGoal, setUpdatedGoal] = useState<ExistingGoal>({
    _id: "2",
    choiceId: "b2c3d4e5-f6a7-8901-bcde-f234567890ab",
    goal: "Read 12 Books",
    description: "Read one book each month",
    startDate: "2024-01-01T00:00:00Z",
    targetDate: "2024-12-31T00:00:00Z",
    status: "ToDo",
    productivity: "0%",
  });
  const dispatch = useDispatch();
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>(
    (state) => state.auth.token
  );
  const goals = [
    {
      _id: "1",
      choiceId: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      goal: "Learn Python",
      description: "Complete an online Python course",
      startDate: "2024-01-01T00:00:00Z",
      targetDate: "2024-06-01T00:00:00Z",
    },
    {
      _id: "2",
      choiceId: "b2c3d4e5-f6a7-8901-bcde-f234567890ab",
      goal: "Read 12 Books",
      description: "Read one book each month",
      startDate: "2024-01-01T00:00:00Z",
      targetDate: "2024-12-31T00:00:00Z",
    },
  ];
  const [listOfGoals, setListOfGoals] = useState(goals);

  useEffect(() => {
    if (listChoices.choices.length === 0) {
      setRedirectPath("/choices");
      setIsFailure(true);
      setErrorMessage("Please visit Choices first before accessing Goals.");
      return;
    }
    const choiceId = id !== "choose" && id !== undefined ? id : selectedChoice;
    setSelectedChoice(choiceId);
    getList(choiceId as string);
  }, []);

  const handleCloseDeleteGoal = () => {
    setopenDeleteGoal(false);
  };

  const handleAddGoals = () => {
    setOpenAddGoal(true);
  };

  const getList = async (id: string) => {
    try {
      const response = await fetch(
        `http://localhost:3000/goals?choiceId=${id}`,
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
        setListOfGoals(data);
        dispatch(setGoals({goals: data}))
      } else {
        console.log(data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleCloseAddGoals = () => {
    setOpenAddGoal(false);
  };

  const handleCloseUpdatedGoals = () => {
    setOpenUpdateGoal(false);
  };
  const handleUpdateGoal = (goal: ExistingGoal) => {
    setOpenUpdateGoal(true);
    setUpdatedGoal(goal);
  };

  const deleteGoal = async () => {
    try {
      const response = await fetch(`http://localhost:3000/goals/${goalId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `${token}`,
        },
      });
      const data = await response.json();
      console.log(data);
      getList(selectedChoice);
      handleSuccess(true, "Goal Deleted Successfully!")
      
    } catch (error) {
      console.log(error);
    }
  };

  const handleDeleteGoalConfirmation = () => {
    deleteGoal();
    setopenDeleteGoal(false);
  };

  const handleDeleteGoal = (id: string) => {
    setGoalId(id);
    setopenDeleteGoal(true);
  };
  const handleChoiceChange = (event: SelectChangeEvent<string>) => {
    const choice = event.target.value as string;
    setSelectedChoice(choice);
    getList(choice as string);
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

  const navigateToMonthlyGoal = (goalId: string) => {
    dispatch(setActivePage({ activePage: `/monthlyGoals/choose` }));
    navigate(`/monthlyGoals/${goalId}`);
  };

  const handleOpenInitPlan = (goalId: string) => {
    setPlanGoalId(goalId);
    setOpenInitPlan(true);
  };

  const handleOpenViewPlan = (goalId: string) => {
    setPlanGoalId(goalId);
    setOpenViewPlan(true);
  };
  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <FormControl sx={{ minWidth: 180 }}>
          <InputLabel id="select-choice-label" sx={{ color: "#4ade80", fontWeight: 500, fontSize: "13px" }}>
            Choice
          </InputLabel>
          <Select
            labelId="select-choice-label"
            value={selectedChoice}
            onChange={handleChoiceChange}
            label="Choice"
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
            {listChoices.choices.map((choice) => (
              <MenuItem value={choice._id}>{choice.become}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <Button
          onClick={handleAddGoals}
          sx={{
            color: "#4ade80",
            border: "1px solid rgba(74,222,128,0.35)",
            fontSize: "13px",
            fontWeight: 500,
            px: 2,
            "&:hover": { border: "1px solid #4ade80", backgroundColor: "rgba(74,222,128,0.08)" },
          }}
        >
          + Add Goal
        </Button>
        <Button
          onClick={() => setOpenInitPlan(true)}
          sx={{
            color: "#a78bfa",
            border: "1px solid rgba(167,139,250,0.35)",
            fontSize: "13px",
            fontWeight: 500,
            px: 2,
            "&:hover": { border: "1px solid #a78bfa", backgroundColor: "rgba(167,139,250,0.08)" },
          }}
        >
          Initialize Plan
        </Button>
      </div>
      <Note description={goalDescription} />

      <GenericTableNav
        data={listOfGoals}
        updateFunction={handleUpdateGoal}
        deleteFunction={handleDeleteGoal}
        navFunction={navigateToMonthlyGoal}
        planFunction={handleOpenInitPlan}
        viewPlanFunction={handleOpenViewPlan}
      />

      {openAddGoal &&
        ReactDOM.createPortal(
          <AddGoalModal
            isAddGoalOpen={openAddGoal}
            closePopup={handleCloseAddGoals}
            getList={getList}
            selectedChoice = {selectedChoice}
            onSuccess={handleSuccess}
            onFailure={handleFailure}
          />,
          document.getElementById("modal") as HTMLElement
        )}

      {openUpdateGoal &&
        ReactDOM.createPortal(

          <UpdateGoalModal
            isUpdateGoalOpen={openUpdateGoal}
            closePopup={handleCloseUpdatedGoals}
            getList={getList}
            existingGoal={updatedGoal}
            onSuccess={handleSuccess}
            onFailure={handleFailure}
          />,
          document.getElementById("modal") as HTMLElement
        )}

      {openDeleteGoal &&
        ReactDOM.createPortal(
          <DeleteConfirmation
            message="Are you sure you want to delete?"
            onCancel={handleCloseDeleteGoal}
            onConfirm={handleDeleteGoalConfirmation}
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

      {openInitPlan &&
        ReactDOM.createPortal(
          <InitPlanModal
            isOpen={openInitPlan}
            closePopup={() => setOpenInitPlan(false)}
            listOfGoals={listOfGoals}
            selectedGoalId={planGoalId || selectedChoice}
            onSuccess={handleSuccess}
            onFailure={handleFailure}
            onPlanCreated={() => getList(selectedChoice)}
          />,
          document.getElementById("modal") as HTMLElement
        )}

      {openViewPlan &&
        ReactDOM.createPortal(
          <ViewPlanModal
            isOpen={openViewPlan}
            closePopup={() => setOpenViewPlan(false)}
            goalId={planGoalId}
          />,
          document.getElementById("modal") as HTMLElement
        )}
    </>
  );
};

export default ListGoals;
