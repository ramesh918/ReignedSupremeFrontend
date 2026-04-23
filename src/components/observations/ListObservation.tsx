
import Note from "../alerts/Note";
import DeleteForeverIcon from "@mui/icons-material/DeleteForever";
import DrawIcon from "@mui/icons-material/Draw";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
} from "@mui/material";
import styles from "../choices/ListChoice.module.css";
import { useEffect, useState } from "react";
import AddObservationModal from "./AddObservation"
import ReactDOM from "react-dom";
// import UpdateHabitModal from "./UpdateHabit";
import DeleteConfirmation from "../alerts/DeleteConfirmation";
import SuccessModel from "../alerts/Success";
import { useSelector } from "react-redux";
import UpdateObservationModal from "./UpdateObservation";
import FailureModel from "../alerts/Failure";
import {FieldType} from "./UpdateObservation";
import GenericTable from "../UI/GenericTable";
import GenericTableForObservation from "../UI/GenericTableForObservation";

const ObservationDescription = (
  <p>
    <b>Observation: </b> If you observe and learn from your own experience you will become good, along with that
                         If you observe and learn from others experience you will become great
  </p>
);

interface ObservationType {
    _id: string;
    userId: string;
    observation: string;
    actionPlan: string[];
}

interface AuthState {
    token: null | string;
  }

const ListObservation = () => {
  const [openAddObservation, setOpenAddObservation] = useState(false);
  const [openDeleteObservation, setopenDeleteObservation] = useState(false);
  const [observationId, setObservationId] = useState("");
  const [openUpdateObservatin, setOpenUpdateObservation] = useState(false);
  const [selectedObservationFields, setSelectedObservationFields] = useState<FieldType[]>([]);
  const [isFailure, setIsFailure] = useState(false);
  const [errorMessage, setErrorMessage] = useState("")
  const [isSuccessful, setIsSuccessful] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  

  const [updatedObservation, setUpdatedObservation] = useState<ObservationType>({
    _id: "2",
    userId: "u1234567-89ab-cdef-0123-456789abcdef",
    observation: "Observed delay in response time during peak hours.",
    actionPlan: [
      "Investigate server load during peak hours.",
      "Optimize database queries."]
  });

    const dummyData = [
        {
          _id: "a1b2c3d4-e5f6-7890-1234-56789abcdef0",
          userId: "u1234567-89ab-cdef-0123-456789abcdef",
          observation: "Observed delay in response time during peak hours.",
          actionPlan: [
            "Investigate server load during peak hours.",
            "Optimize database queries.",
            "Implement caching mechanisms."
          ]
        },
        {
          _id: "0fedcba9-8765-4321-0987-654321abcdef",
          userId: "v0123456-78ab-cdef-9012-3456789abcde",
          observation: "Inconsistent data syncing between primary and backup databases.",
          actionPlan: [
            "Check data syncing configurations.",
            "Implement error logging for sync failures.",
            "Conduct regular audits of database sync status."
          ]
        }
      ];
      
  const [listOfObservations, setListOfObservations] = useState<ObservationType[]>(dummyData)
  
 
  const token = useSelector<{ auth: AuthState }, AuthState["token"]>(
    (state) => state.auth.token
  );
 
  useEffect(() => {
   
    getList();
  }, []);


 
  const getList = async () => {
    try {
      const response = await fetch(
        `http://localhost:3000/observation`,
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

        setListOfObservations(data);
      } else {
        console.log(data);

        setListOfObservations([]);
      }
    } catch (error) {
      console.log(error);
    }
  };



  const handleCloseUpdatedObservation = () => {
    setOpenUpdateObservation(false);
  };
  const handleUpdateObservation = (observation: ObservationType) => {
    console.log(observation);
    setOpenUpdateObservation(true);
    setUpdatedObservation(observation);
    setSelectedObservationFields(
      observation.actionPlan.map((action, index) => ({ id: index.toString(), value: action }))
    );
  };

  const deleteObservation = async () => {
    try {
      const response = await fetch(`http://localhost:3000/observation/${observationId}`, {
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
      handleSuccess(true, "Deleted Observation Successfully")
    } catch (error) {
      console.log(error);
    }
  };

  const handleDeleteObservationConfirmation = () => {
    deleteObservation();
    setopenDeleteObservation(false);
  };

  const handleCloseDeleteObservation = () => {
    setopenDeleteObservation(false);
  };

  const handleAddObservations = () => {
    setOpenAddObservation(true);
  };

  const handleCloseAddObservation = () => {
    setOpenAddObservation(false);
  };

  const handleDeleteObservation = (id: string) => {
    console.log(id);
    setObservationId(id);
    setopenDeleteObservation(true);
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



  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
        <Button
          onClick={handleAddObservations}
          sx={{
            color: "#4ade80",
            border: "1px solid rgba(74,222,128,0.35)",
            fontSize: "13px",
            fontWeight: 500,
            px: 2,
            "&:hover": { border: "1px solid #4ade80", backgroundColor: "rgba(74,222,128,0.08)" },
          }}
        >
          + Add Observation
        </Button>
      </div>
      <Note description={ObservationDescription} />

      <GenericTableForObservation data={listOfObservations} updateFunction={handleUpdateObservation} deleteFunction={handleDeleteObservation}/>



       {openAddObservation &&
        ReactDOM.createPortal(
          <AddObservationModal
            isAddObservationOpen={openAddObservation}
            closePopup={handleCloseAddObservation}
            getList={getList}
            onSuccess={handleSuccess}
            onFailure={handleFailure}
          />,
          document.getElementById("modal") as HTMLElement
        )}
  
      {openUpdateObservatin &&
        ReactDOM.createPortal(
          <UpdateObservationModal
            isUpdateObservationOpen={openUpdateObservatin}
            closePopup={handleCloseUpdatedObservation}
            getList={getList}
            existingObseration={updatedObservation}
            selectedObservationFields = {selectedObservationFields}
            onSuccess={handleSuccess}
            onFailure={handleFailure}
          />,
          document.getElementById("modal") as HTMLElement
        )}

      {openDeleteObservation &&
        ReactDOM.createPortal(
          <DeleteConfirmation
            message="Are you sure you want to delete?"
            onCancel={handleCloseDeleteObservation}
            onConfirm={handleDeleteObservationConfirmation}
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

export default ListObservation;

