import { Modal, Button, Typography, Box } from "@mui/material";
import { FC } from "react";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from '@mui/icons-material/Cancel';
type SuccessModelProps = {
  message: string;
  isOpen: boolean;
  onClose: () => void;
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

const SuccessModel: FC<SuccessModelProps> = ({
  message,
  isOpen,
  onClose
}: SuccessModelProps) => {
  return (
    <Modal open={isOpen} onClose={onClose}>
      <Box sx={{ display: "flex", alignItems: "center", ...style }}>
        <CheckCircleIcon sx={{ color: "green", fontSize: 50, flex: "2" }} />
        <Typography
          variant="h6"
          component="div"
          sx={{ mt: 2, ml: 2, flex: "8" }}
        >
          {message}
        </Typography>
        <Button onClick={onClose} sx={{ mt: 2, ml: 2, flex: "2" }}>
          <CancelIcon/>
        </Button>
      </Box>
    </Modal>
  );
};

export default SuccessModel;
