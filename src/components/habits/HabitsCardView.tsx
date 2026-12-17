import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardActions,
  Grid,
  Button,
  Typography,
  Box,
  Chip,
  TextField,
  InputAdornment,
} from '@mui/material';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import DrawIcon from '@mui/icons-material/Draw';
import SearchIcon from '@mui/icons-material/Search';

interface Habit {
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
  seriesId?: string;
  productionCare?: string[];
  category?: 'important' | 'urgent' | 'urgent_important';
}

type Props = {
  data: Habit[];
  updateFunction: (item: Habit) => void;
  deleteFunction: (id: string) => void;
};

const getCategoryConfig = (category?: string) => {
  switch (category) {
    case 'urgent_important':
      return {
        bg: '#460808',
        borderColor: '#FF0000',
        titleColor: '#FFB6C1',
        accent: '#FF1744',
      };
    case 'urgent':
      return {
        bg: '#0a0a09',
        borderColor: '#FFD700',
        titleColor: '#FFF8DC',
        accent: '#FFA500',
      };
    case 'important':
    default:
      return {
        bg: '#463908',
        borderColor: '#60a5fa',
        titleColor: '#87CEEB',
        accent: '#60a5fa',
      };
  }
};

const getCategoryLabel = (category?: string) => {
  switch (category) {
    case 'urgent_important':
      return '🔴 Urgent & Important';
    case 'urgent':
      return '🟠 Urgent';
    case 'important':
    default:
      return '🔵 Important';
  }
};

const HabitsCardView: React.FC<Props> = ({ data, updateFunction, deleteFunction }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredData = data.filter((habit) =>
    habit.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    habit.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    habit.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatTimeFromUTC = (utcTime: string): string => {
    const match = utcTime.match(/(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):\d{2}/);
    if (match) {
      const [, year, month, day, hour, minute] = match;
      return `${month}/${day}/${year}`;
    }
    return utcTime;
  };

  if (data.length === 0) return null;

  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ mb: 3 }}>
        <TextField
          fullWidth
          placeholder="Search habits by title, description, or location..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: 'rgba(255,255,255,0.5)' }} />
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              color: 'white',
              backgroundColor: 'rgba(255,255,255,0.05)',
              '& fieldset': {
                borderColor: 'rgba(255,255,255,0.2)',
              },
              '&:hover fieldset': {
                borderColor: 'rgba(255,255,255,0.3)',
              },
              '&.Mui-focused fieldset': {
                borderColor: '#FCD34D',
              },
            },
            '& .MuiOutlinedInput-input::placeholder': {
              color: 'rgba(255,255,255,0.4)',
              opacity: 1,
            },
          }}
        />
      </Box>

      <Grid container spacing={2}>
        {filteredData.map((habit) => {
          const categoryConfig = getCategoryConfig(habit.category);
          return (
          <Grid item xs={12} sm={6} md={3} key={habit._id}>
            <Card
              sx={{
                backgroundColor: categoryConfig.bg,
                borderLeft: `4px solid ${habit.isDone ? '#66BB6A' : categoryConfig.borderColor}`,
                border: `1px solid ${categoryConfig.borderColor}33`,
                transition: 'all 0.3s ease',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  borderLeft: `4px solid ${habit.isDone ? '#81C784' : categoryConfig.accent}`,
                  boxShadow: `0 8px 24px rgba(${
                    habit.isDone ? '76,175,80' : '255,183,77'
                  },0.3)`,
                },
              }}
            >
              <CardContent sx={{ flex: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 1, gap: 1, flexWrap: 'wrap' }}>
                  <Typography
                    variant="h6"
                    component="div"
                    sx={{
                      color: categoryConfig.titleColor,
                      fontWeight: 600,
                      fontSize: '1.1rem',
                      wordBreak: 'break-word',
                      flex: 1,
                    }}
                  >
                    {habit.title}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 0.5, flexShrink: 0 }}>
                    <Chip
                      label={habit.isDone ? 'Done' : 'Pending'}
                      size="small"
                      sx={{
                        backgroundColor: habit.isDone ? 'rgba(129,199,132,0.5)' : 'rgba(255,183,77,0.5)',
                        color: '#FFFFFF',
                        fontWeight: 500,
                      }}
                    />
                    <Chip
                      label={getCategoryLabel(habit.category)}
                      size="small"
                      sx={{
                        backgroundColor: `${categoryConfig.borderColor}40`,
                        color: categoryConfig.titleColor,
                        fontWeight: 500,
                        fontSize: '0.75rem',
                      }}
                    />
                  </Box>
                </Box>

                <Typography
                  variant="body2"
                  sx={{
                    color: '#FFFFFF',
                    mb: 2,
                    minHeight: '40px',
                    lineHeight: 1.5,
                  }}
                >
                  {habit.description}
                </Typography>

                <Box sx={{ space: 1 }}>
                  <Box sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="caption" sx={{ color: '#FFFFFF' }}>
                      Location:
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#FFFFFF' }}>
                      {habit.location}
                    </Typography>
                  </Box>

                  <Box sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="caption" sx={{ color: '#FFFFFF' }}>
                      Time:
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#FFFFFF' }}>
                      {habit.startTime.split('T')[1]?.substring(0, 5) || 'N/A'} - {habit.endTime.split('T')[1]?.substring(0, 5) || 'N/A'}
                    </Typography>
                  </Box>

                  <Box sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="caption" sx={{ color: '#FFFFFF' }}>
                      Duration:
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#FFFFFF' }}>
                      {habit.plannedPeriodInMinutes} mins
                    </Typography>
                  </Box>

                  {habit.productionCare && habit.productionCare.length > 0 && (
                    <Box sx={{ mb: 1.5 }}>
                      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)', display: 'block', mb: 0.5 }}>
                        Production Care:
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#FFFFFF' }}>
                        {habit.productionCare.join(', ')}
                      </Typography>
                    </Box>
                  )}

                  <Box sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="caption" sx={{ color: '#FFFFFF' }}>
                      Productivity:
                    </Typography>
                    <Box
                      sx={{
                        width: '60px',
                        height: '4px',
                        backgroundColor: 'rgba(255,255,255,0.3)',
                        borderRadius: '2px',
                        overflow: 'hidden',
                      }}
                    >
                      <Box
                        sx={{
                          height: '100%',
                          width: `${Math.min(habit.productivity * 10, 100)}%`,
                          backgroundColor: `${
                            habit.productivity >= 8
                              ? '#81C784'
                              : habit.productivity >= 5
                              ? '#FFB74D'
                              : '#FF6E40'
                          }`,
                          transition: 'width 0.3s ease',
                        }}
                      />
                    </Box>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)', minWidth: '20px' }}>
                      {habit.productivity}/10
                    </Typography>
                  </Box>

                  {habit.seriesId && (
                    <Box sx={{ mb: 1 }}>
                      <Chip
                        label={`Series …${habit.seriesId.slice(-6)}`}
                        size="small"
                        sx={{
                          backgroundColor: 'rgba(0,0,0,0.15)',
                          color: '#FFFFFF',
                          fontSize: '0.7rem',
                        }}
                      />
                    </Box>
                  )}

                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)' }}>
                    {formatTimeFromUTC(habit.startTime)} to {formatTimeFromUTC(habit.endTime)}
                  </Typography>
                </Box>
              </CardContent>

              <CardActions
                sx={{
                  pt: 0,
                  display: 'flex',
                  gap: 1,
                  borderTop: '1px solid rgba(0,0,0,0.1)',
                }}
              >
                <Button
                  onClick={() => updateFunction(habit)}
                  size="small"
                  sx={{
                    color: '#FFFFFF',
                    '&:hover': {
                      backgroundColor: 'rgba(0,0,0,0.1)',
                    },
                  }}
                  startIcon={<DrawIcon fontSize="small" />}
                >
                  Edit
                </Button>
                <Button
                  onClick={() => deleteFunction(habit._id)}
                  size="small"
                  sx={{
                    color: '#FFFFFF',
                    '&:hover': {
                      backgroundColor: 'rgba(0,0,0,0.1)',
                    },
                  }}
                  startIcon={<DeleteForeverIcon fontSize="small" />}
                >
                  Delete
                </Button>
              </CardActions>
            </Card>
          </Grid>
          );
        })}
      </Grid>

      {filteredData.length === 0 && searchQuery && (
        <Box
          sx={{
            textAlign: 'center',
            py: 4,
            color: 'rgba(0,0,0,0.6)',
          }}
        >
          <Typography>No habits match your search.</Typography>
        </Box>
      )}
    </Box>
  );
};

export default HabitsCardView;
