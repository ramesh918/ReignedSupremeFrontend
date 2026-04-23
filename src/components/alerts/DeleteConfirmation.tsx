import { Modal, Button, Typography, Box } from "@mui/material";
import { FC, useState } from "react";
type DeleteConfrimationProps = {
    message: string;
    onConfirm: () => void;
    onCancel: () => void;
}
// import style from "./Success"
const style = {
    marginTop: "20%",
    width: "500px",
    backgroundColor: "#090940",
    color: "white",
    border: "2px solid white",
    borderRadius: "20px",
    marginLeft: "25%"
}
const DeleteConfirmation: FC<DeleteConfrimationProps> = ({ message, onCancel, onConfirm }) => {
   
   const [open, setOpen] = useState(true);
    const handleClose = () => {
        setOpen(false);
        onCancel();
    };
    // Use the properties here
    return (
        <Modal open={open} onClose={handleClose} >
        <Box sx={{ display: "flex", alignItems: "center", ...style }}>
          <Typography
            variant="h6"
            component="div"
            sx={{ mt: 2, ml: 2, flex: "8" }}
          >
            {message}
          </Typography>
          <Button onClick={onConfirm} sx={{ mt: 2, ml: 2, flex: "2" }}>
            YES
          </Button>
          <Button onClick={handleClose} sx={{ mt: 2, ml: 2, flex: "2" }}>
            NO
          </Button>
        </Box>
      </Modal>
    );
};

export default DeleteConfirmation;