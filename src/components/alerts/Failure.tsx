import { Modal, Button, Typography, Box } from "@mui/material";
import { FC, useEffect, useState } from "react";
import HighlightOffIcon from '@mui/icons-material/HighlightOff';

import CancelIcon from '@mui/icons-material/Cancel';
type FailureModelProps = {
  message: string;
  openModel: boolean;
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

const FailureModel: FC<FailureModelProps> = ({
  message,
  openModel,
  onClose
}: FailureModelProps) => {
  const [open, setOpen] = useState(openModel);

  useEffect(() => {
    const timer = setTimeout(() => {
      setOpen(false);
      // Optional: Call onClose after 3 seconds
    }, 3000 * 3000);

    return () => clearTimeout(timer);
  }, []);

  

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={{ display: "flex", alignItems: "center", ...style }}>
        <HighlightOffIcon sx={{ color: "red", fontSize: 50, flex: "2" }} />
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

export default FailureModel;
