import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import AddChoiceModal from "./AddChoice";
import ReactDOM from "react-dom";
import DeleteConfirmation from "../alerts/DeleteConfirmation";
import UpdateChoiceModal from "./UpdateChoice";
import Note from "../alerts/Note";
import { useDispatch } from "react-redux";
import { setChoices as setChoicesInStore } from "../../store/choiceSlice";
import { setActivePage } from "../../store/activePageSlice";
import SuccessModel from "../alerts/Success";
import { setGoals } from "../../store/goalsSlice";
import { setMonthlyGoals } from "../../store/monthlyGoalsSlice";
import FailureModel from "../alerts/Failure";
import GenericTableNav from "../UI/GenericTableNav";
import Button from "@mui/material/Button";

interface AuthState {
  token: null | string;
}

type ChoiceType = {
   _id: string;
   become: string;
}
const ListChoices = () => {
  const [choices, setChoices] = useState([
    { _id: "1", become: "get six pack" },
    { _id: "2", become: "become expertise in DSA" },
    { _id: "3", become: "read 20 books by 2025" },
  ]);
  const [isSuccessful, setIsSuccessful] = useState(false);
  const [isFailure, setIsFailure] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [openAddChoice, setOpenAddChoice] = useState(false);
  const [openDeleteChoice, setOpenDeleteChoice] = useState(false);
  const [choiceId, setChoiceId] = useState("");
  const [openUpdateChoice, setOpenUpdateChoice] = useState(false);
  const [updatedChoice, setUpdatedChoice] = useState<ChoiceType>({
    _id: choiceId,
    become: "become wise",
  });
  const [successMessage, setSuccessMessage] = useState("");
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>(
    (state) => state.auth.token
  );

  const getList = async () => {
    try {
      const response = await fetch("http://localhost:3000/choices", {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `${token}`,
        },
      });
      const data = await response.json();
      setChoices(data);
      dispatch(setChoicesInStore({ choices: data }));
      return data;
    } catch (error) {
      console.log(error);
    }
  };

  const getListOfGoals = async () => {
    try {
      const response = await fetch("http://localhost:3000/goals", {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `${token}`,
        },
      });
      const data = await response.json();
      dispatch(setGoals({ goals: data }));
      return data;
    } catch (error) {
      console.log(error);
    }
  };

  const getListOfMonthlyGoals = async () => {
    try {
      const response = await fetch("http://localhost:3000/monthlyGoals", {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `${token}`,
        },
      });
      const data = await response.json();
      console.log("monthlyGoals", data);
      dispatch(setMonthlyGoals({ monthlyGoals: data }));
      return data;
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    getList();
    getListOfGoals();
    getListOfMonthlyGoals();
  }, []);

  const navigateToGoal = (choiceId: string) => {
    dispatch(setActivePage({ activePage: `/goals/choose` }));
    navigate(`/goals/${choiceId}`);
  };

  const handleAddChoice = () => {
    setOpenAddChoice(true);
  };

  const handleCloseAddChoice = () => {
    setOpenAddChoice(false);
  };

  const handleCloseUpdateChoice = () => {
    setOpenUpdateChoice(false);
  };

  const handleDeleteChoice = (id: string) => {
    setChoiceId(id);
    setOpenDeleteChoice(true);
  };

  const handleUpdateChoice = (item: any) => {
    setOpenUpdateChoice(true);
    setUpdatedChoice(item);
  };

  const handleCloseDeleteChoice = () => {
    setOpenDeleteChoice(false);
    setChoiceId("");
  };

  const deleteChoice = async () => {
    const id = choiceId;
    try {
      const response = await fetch(`http://localhost:3000/choices/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `${token}`,
        },
      });
      const data = await response.json();
      console.log(data);
      getList();
      setIsSuccessful(true);
      setSuccessMessage("Choice Deleted Successfully");
      handleSuccess(true, "Choice Deleted Successfully");
    } catch (error) {
      console.log(error);
    }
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

  const handleDeleteChoiceConfirmation = () => {
    deleteChoice();
    setOpenDeleteChoice(false);
  };
  const choiceDescription = (
    <p>
      <b>Choice: </b>What you want to <b>become</b> in life is your choice
    </p>
  );

  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
        <Button
          onClick={handleAddChoice}
          sx={{
            color: "#4ade80",
            border: "1px solid rgba(74,222,128,0.35)",
            fontSize: "13px",
            fontWeight: 500,
            px: 2,
            "&:hover": { border: "1px solid #4ade80", backgroundColor: "rgba(74,222,128,0.08)" },
          }}
        >
          + Add Choice
        </Button>
      </div>
      <Note description={choiceDescription} />

      <GenericTableNav
        data={choices}
        updateFunction={handleUpdateChoice}
        deleteFunction={handleDeleteChoice}
        navFunction={navigateToGoal}
      />

      {openAddChoice &&
        ReactDOM.createPortal(
          <AddChoiceModal
            isAddChoiceOpen={openAddChoice}
            closePopup={handleCloseAddChoice}
            getList={getList}
            onSuccess={handleSuccess}
            onFailure={handleFailure}
          />,
          document.getElementById("modal") as HTMLElement
        )}
      {openUpdateChoice &&
        ReactDOM.createPortal(
          <UpdateChoiceModal
            isUpdateChoiceOpen={openUpdateChoice}
            closePopup={handleCloseUpdateChoice}
            getList={getList}
            existingChoice={updatedChoice}
            onSuccess={handleSuccess}
            onFailure={handleFailure}
          />,
          document.getElementById("modal") as HTMLElement
        )}
      {openDeleteChoice &&
        ReactDOM.createPortal(
          <DeleteConfirmation
            message="Are you sure you want to delete?"
            onCancel={handleCloseDeleteChoice}
            onConfirm={handleDeleteChoiceConfirmation}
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
    </>
  );
};

export default ListChoices;
