import { FC, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Modal from "@mui/material/Modal";
import Form, { FormHandle } from "../UI/Form";
import Input from "../UI/Input";
import Button from "../UI/Button";
import buttonStyles from "../UI/Button.module.css";

type UpdateHabitProp = {
  isTodayHabitOpen: boolean;
  closePopup: () => void;
  todayHabits: (date:string)=> void;
};

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 400,
  bgcolor: "#12094f",
  color: "white",
  border: "2px solid white",
  borderRadius: 6,
  boxShadow: 24,
  p: 4,
};


const TodayHabitModal: FC<UpdateHabitProp> = ({
  isTodayHabitOpen,
  closePopup,
  todayHabits
}: UpdateHabitProp) => {

 

  const formatDateTimeLocal = (date: string) => {
    if (!date) return "";
    const d = new Date(date);
    const pad = (num: number) => String(num).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  };
  const [formValues, setFormValues] = useState({
    date: formatDateTimeLocal((new Date()).toISOString())
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value, type, checked } = e.target;
    setFormValues((prevValues) => ({
      ...prevValues,
      [id]: type === "checkbox" ? checked :  value 
    }));
  };




  const handleClose = () => closePopup();
  const customRef = useRef<FormHandle>(null);
  async function handleSave(data: unknown) {
    const extractedData = data as {
        
        date: string;
       
    };
    console.log("extractedData", extractedData);
    
    const requiredDate = formatDateTimeLocal(extractedData.date);

    todayHabits(requiredDate)
  }

  return (
  
      <Modal
        open={isTodayHabitOpen}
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
            Select The Date
          
          </Typography>
          <Form onSave={handleSave} ref={customRef}>
           
              
             
            <Input
              type="datetime-local"
              label="Date"
              id="date"
              value={formValues.date}
              onChange={handleInputChange}
            />
            <p>
              <Button className={buttonStyles.submitButton}>Submit</Button>
              <Button onClick={handleClose} className={buttonStyles.closeButton}> Close</Button>
            </p>
          </Form>
        </Box>
      </Modal>
      
    
  );
};

export default TodayHabitModal;
