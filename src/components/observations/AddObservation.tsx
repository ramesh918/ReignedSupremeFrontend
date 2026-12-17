import { FC, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Modal from "@mui/material/Modal";
import Form, { FormHandle } from "../UI/Form";
import Input from "../UI/Input";
import Button from "../UI/Button";
import axios from "axios";
import { useSelector } from "react-redux";
import buttonStyles from "../UI/Button.module.css";
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';

type AddObservationProp = {
  isAddObservationOpen: boolean;
  closePopup: () => void;
  getList: () => void;
  onSuccess: (status:boolean, message: string) => void;
  onFailure: (status:boolean, message: string) => void;
};

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 500,
  bgcolor: "#12094f",
  color: "white",
  border: "2px solid white",
  borderRadius: 6,
  boxShadow: 24,
  p: 4,
};

interface AuthState {
  token: null | string;
}

const AddObservationModal: FC<AddObservationProp> = ({
  isAddObservationOpen,
  closePopup,
  getList,
  onSuccess,
  onFailure,
}: AddObservationProp) => {
 
  const [fields, setFields] = useState<{ id: number; value: string }[]>([]);

  const token = useSelector<{ auth: AuthState }, AuthState["token"]>(
    (state) => state.auth.token
  );
  const handleClose = () => closePopup();

  const customRef = useRef<FormHandle>(null);

  const handleAddField = () => {
    setFields([...fields, { id: Date.now(), value: "" }]);
  };

  const handleRemoveField = (id: number) => {
    setFields(fields.filter((field) => field.id !== id));
  };

  const handleInputChange = (id: number, value: string) => {
    setFields(
      fields.map((field) => (field.id === id ? { ...field, value } : field))
    );
  };


  function transformObject(obj: Record<string, unknown>) {
    const transformed: { observation: string; actionPlan: string[] } = { observation: '', actionPlan: [] };

    for (const key in obj) {
      if (key === 'observation' && typeof obj[key] === 'string') {
        transformed.observation = obj[key] as string;
      } else if (key.startsWith('actionId-') && typeof obj[key] === 'string') {
        transformed.actionPlan.push(obj[key] as string);
      }
    }

    return transformed;
  }

  async function handleSave(data: unknown) {
    console.log(data);
    const extractedData = data as {
      observation: string;
      actionsPlan: string[]
    };
     console.log(extractedData);

     const requiredData = transformObject(extractedData)
    try {
      const response = await axios.post(
        "http://localhost:3000/observation",
        requiredData,
        {
          headers: {
            Authorization: `${token}`,
          },
        }
      );

      if (response.status === 201 || response.status === 200) {
        customRef.current?.clear();
        onSuccess(true, "Observation Created Successfully!");
        getList();
        setFields([])
        closePopup()

      }
    } catch (error) {
      
      console.error("Error creating Observation:", error);

      let errorMessage = "Observation Creation Failed";

      // Check if the error is an Axios error
      if (axios.isAxiosError(error)) {
        if (
          error.response &&
          error.response.data &&
          error.response.data.error
        ) {
          errorMessage = error.response.data.error;
        }
      }

      onFailure(true,errorMessage)
    }
  }

  return (
  
      <Modal
        open={isAddObservationOpen}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={style}>
          <Typography
            id="modal-modal-title"
            variant="h6"
            component="h2"
            sx={{ textAlign: "center" }}
          >
            Add Observation
          </Typography>
          <Form onSave={handleSave} ref={customRef}>
            <Input type="textarea" label="Observation" id="observation" />

            
            <p>Action  : <AddIcon className={buttonStyles.submitButton} onClick={handleAddField}/>
            </p>
            {fields.map((field, index) => (
              <div
              key={field.id}
              style={{ display: "flex", alignItems: "center" }}
            >
              <Input
                label={`action-${index + 1}`}
                id={`actionId-${field.id}`}
                type="text"
                value={field.value}
                onChange={(e) => handleInputChange(field.id, e.target.value)}
                style={{ flex: 1 }}
              />
              <RemoveIcon
                className={buttonStyles.closeButton}
                onClick={() => handleRemoveField(field.id)}
                style={{ cursor: "pointer", marginLeft: "8px", padding: "0px" }}
              />
            </div>
            ))}

            <p>
              <Button className={buttonStyles.submitButton}>Submit</Button>
              <Button onClick={handleClose} className={buttonStyles.closeButton}>
                Close
              </Button>
            </p>
          </Form>
        </Box>
      </Modal>

    
  );
};

export default AddObservationModal;
