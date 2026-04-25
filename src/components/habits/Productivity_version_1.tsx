import React, { FC } from 'react';
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Modal from "@mui/material/Modal";
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import { Line } from 'react-chartjs-2';
import { Chart, registerables, ChartData, ChartOptions } from 'chart.js';
import moment from "moment";

// Register Chart.js components
Chart.register(...registerables);

interface existingHabit {
  _id: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  monthlyGoalId: string;
  location: string;
  plannedPeriodInMinutes: number;
  isDone: boolean;
  productivity: number;
}

type ProductivityProp = {
  isProductivityOpen: boolean;
  closePopup: () => void;
  getList: existingHabit[];
};

const style = {
  position: "absolute",
  top: "55%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 700,
  height: 300,
  bgcolor: "#12094f",
  color: "white",
  border: "2px solid white",
  borderRadius: 6,
  boxShadow: 24,
  p: 4,
};

const ProductivityModal: FC<ProductivityProp> = ({
  isProductivityOpen,
  closePopup,
  getList,
}: ProductivityProp) => {

  console.log('getList', getList);

  // Generate a complete list of dates from the first to the last data point
  const startDate = moment(getList[0]?.startTime);
  const endDate = moment(getList[getList.length - 1]?.startTime);
  const completeDates: string[] = [];
  
  for (let date = startDate.clone(); date.isSameOrBefore(endDate); date.add(1, 'days')) {
    completeDates.push(date.format('DD-MM-YYYY'));
  }
  
  // Process the getList array to extract labels and data, filling missing dates with zero
  const labels = completeDates;
  const dataPoints = labels.map(label => {
    const habit = getList.find(habit => moment(habit.startTime).format('DD-MM-YYYY') === label);
    return habit ? habit.productivity : 0;
  });
  
  console.log('labels', labels);
  console.log('dataPoints', dataPoints);
  

  labels.reverse();
  dataPoints.reverse();

  const data: ChartData<'line'> = {
    labels: labels,
    datasets: [
      {
        label: 'Productivity Over Time',
        backgroundColor: 'rgba(75,192,192,0.2)',
        borderColor: 'rgba(75,192,192,1)',
        borderWidth: 1,
        hoverBackgroundColor: 'rgba(75,192,192,0.4)',
        hoverBorderColor: 'rgba(75,192,192,1)',
        data: dataPoints,
      },
    ],
  };

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        type: 'category',
      },
    },
  };

  return (
    <Modal
      open={isProductivityOpen}
      onClose={closePopup}
      aria-labelledby="modal-modal-title"
      aria-describedby="modal-modal-description"
    >
      <Box sx={style}>
        <IconButton
          aria-label="close"
          onClick={closePopup}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: 'white',
          }}
        >
          <CloseIcon />
        </IconButton>
        <Typography
          id="modal-modal-title"
          variant="h6"
          component="h2"
          sx={{ textAlign: "center" }}
        >
          Productivity
        </Typography>
        <Line data={data} options={options} />
      </Box>
    </Modal>
  );
};

export default ProductivityModal;
