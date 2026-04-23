import React, { FC } from 'react';
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Modal from "@mui/material/Modal";
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import { Line, Pie, Doughnut } from 'react-chartjs-2';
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
  weeklyGoalId: string;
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
  width: 750,
  height: 550,
  bgcolor: "#12094f",
  color: "white",
  border: "2px solid white",
  borderRadius: 6,
  boxShadow: 24,
  p: 2,
};

const ProductivityModal: FC<ProductivityProp> = ({
  isProductivityOpen,
  closePopup,
  getList,
}: ProductivityProp) => {

  console.log('getList', getList);

  const startDate = moment(getList[0]?.startTime);
  const endDate = moment(getList[getList.length - 1]?.startTime);
  const completeDates: string[] = [];
  
  for (let date = startDate.clone(); date.isSameOrBefore(endDate); date.add(1, 'days')) {
    completeDates.push(date.format('DD-MM-YYYY'));
  }
  
  const labels = completeDates;
  const dataPoints = labels.map(label => {
    const habit = getList.find(habit => moment(habit.startTime).format('DD-MM-YYYY') === label);
    return habit ? habit.productivity : 0;
  });
  
  labels.reverse();
  dataPoints.reverse();

  const lineChartData: ChartData<'line'> = {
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

  const lineChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        type: 'category',
      },
    },
  };

  const completedCount = getList.filter(habit => habit.isDone).length;
  const incompleteCount = getList.length - completedCount;
  const completionPercentage = ((completedCount / getList.length) * 100) || 0;

  const pieChartData: ChartData<'pie'> = {
    labels: ['Completed', 'Incomplete'],
    datasets: [
      {
        label: 'Days',
        data: [completedCount, incompleteCount],
        backgroundColor: ['#4CAF50', '#F44336'],
        hoverBackgroundColor: ['#66BB6A', '#E57373'],
      },
    ],
  };

  const gaugeChartData: ChartData<'doughnut'> = {
    labels: ['Completed', 'Remaining'],
    datasets: [
      {
        data: [completionPercentage, 100 - completionPercentage],
        backgroundColor: ['#4CAF50', '#D3D3D3'],
        borderWidth: 1
      },
    ],
  };

  return (
    <Modal
      open={isProductivityOpen}
      onClose={closePopup}
      aria-labelledby="modal-modal-title"
      aria-describedby="modal-modal-description"
    
    >
      <Box sx={style} >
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
          Productivity & Task Completion
        </Typography>
        <Box sx={{ display: "flex", justifyContent: "center", flexWrap: "wrap" }}>
          <Box sx={{ width: "100%", display: "flex", justifyContent: "center" }}>
            <Box sx={{ width: 600, height: 250 }}>
              <Typography variant="subtitle1" sx={{ textAlign: "center" }}>Productivity Trend</Typography>
              <Line data={lineChartData} options={lineChartOptions} />
            </Box>
          </Box>
          <Box sx={{ width: "100%", display: "flex", justifyContent: "center", gap: 4, mt: 2 }}>
            <Box sx={{ width: 200, height: 300 }}>
              <Typography variant="subtitle1" sx={{ textAlign: "center" }}>Task Completion Days</Typography>
              <Pie data={pieChartData} />
            </Box>
            <Box sx={{ width: 200, height: 300 }}>
              <Typography variant="subtitle1" sx={{ textAlign: "center" }}>Completion Percentage</Typography>
              <Doughnut data={gaugeChartData} />
              <Typography variant="h6" sx={{ textAlign: "center", color: 'white', mt: 1 }}>
                {completionPercentage.toFixed(2)}%
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    </Modal>
  );
};

export default ProductivityModal;
