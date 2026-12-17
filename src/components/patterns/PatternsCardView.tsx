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

interface PatternItem {
  _id: string;
  title: string;
  origin: string;
  type: string;
  action: string;
  status: string;
  description: string;
  triggers: string[];
  advantages: string[];
  disadvantages: string[];
  tags: string[];
}

type Props = {
  data: PatternItem[];
  updateFunction: (item: PatternItem) => void;
  deleteFunction: (id: string) => void;
};

const TYPE_COLOR: Record<string, string> = {
  Good: '#4ade80',
  Bad: '#f87171',
  Neutral: '#94a3b8',
};

const ACTION_COLOR: Record<string, string> = {
  Enforce: '#4ade80',
  Decrease: '#f87171',
  Monitor: '#fbbf24',
};

const STATUS_COLOR: Record<string, string> = {
  Active: '#60a5fa',
  Working: '#fbbf24',
  Transformed: '#4ade80',
};

const ORIGIN_COLOR: Record<string, string> = {
  Brain: '#c084fc',
  Body: '#38bdf8',
};

const getCardBackground = (type?: string) => {
  switch (type) {
    case 'Good':
      return '#1a4620';
    case 'Bad':
      return '#4a1f1f';
    case 'Neutral':
    default:
      return '#2a2a3e';
  }
};

const PatternsCardView: React.FC<Props> = ({ data, updateFunction, deleteFunction }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredData = data.filter((pattern) =>
    pattern.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    pattern.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (data.length === 0) return null;

  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ mb: 3 }}>
        <TextField
          fullWidth
          placeholder="Search patterns by title or description..."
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
        {filteredData.map((pattern) => {
          const bgColor = getCardBackground(pattern.type);
          return (
            <Grid item xs={12} sm={6} md={4} key={pattern._id}>
              <Card
                sx={{
                  backgroundColor: bgColor,
                  border: `1px solid ${TYPE_COLOR[pattern.type]}40`,
                  transition: 'all 0.3s ease',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: `0 8px 24px ${TYPE_COLOR[pattern.type]}40`,
                    borderColor: `${TYPE_COLOR[pattern.type]}80`,
                  },
                }}
              >
                <CardContent sx={{ flex: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 1.5, gap: 1, flexWrap: 'wrap' }}>
                    <Typography
                      variant="h6"
                      component="div"
                      sx={{
                        color: TYPE_COLOR[pattern.type],
                        fontWeight: 600,
                        fontSize: '1.1rem',
                        wordBreak: 'break-word',
                        flex: 1,
                      }}
                    >
                      {pattern.title}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', gap: 1, mb: 1.5, flexWrap: 'wrap' }}>
                    <Chip
                      label={pattern.type}
                      size="small"
                      sx={{
                        backgroundColor: `${TYPE_COLOR[pattern.type]}30`,
                        color: TYPE_COLOR[pattern.type],
                        fontWeight: 500,
                      }}
                    />
                    <Chip
                      label={pattern.action}
                      size="small"
                      sx={{
                        backgroundColor: `${ACTION_COLOR[pattern.action]}30`,
                        color: ACTION_COLOR[pattern.action],
                        fontWeight: 500,
                      }}
                    />
                    <Chip
                      label={pattern.status}
                      size="small"
                      sx={{
                        backgroundColor: `${STATUS_COLOR[pattern.status]}30`,
                        color: STATUS_COLOR[pattern.status],
                        fontWeight: 500,
                      }}
                    />
                    <Chip
                      label={pattern.origin}
                      size="small"
                      sx={{
                        backgroundColor: `${ORIGIN_COLOR[pattern.origin]}30`,
                        color: ORIGIN_COLOR[pattern.origin],
                        fontWeight: 500,
                      }}
                    />
                  </Box>

                  {pattern.description && (
                    <Typography
                      variant="body2"
                      sx={{
                        color: 'rgba(255,255,255,0.8)',
                        mb: 1.5,
                        minHeight: '40px',
                        lineHeight: 1.5,
                      }}
                    >
                      {pattern.description}
                    </Typography>
                  )}

                  {pattern.triggers.length > 0 && (
                    <Box sx={{ mb: 1.5 }}>
                      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', display: 'block', fontWeight: 600, mb: 0.5 }}>
                        Triggers
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {pattern.triggers.map((trigger, idx) => (
                          <Chip
                            key={idx}
                            label={trigger}
                            size="small"
                            sx={{
                              backgroundColor: 'rgba(255,255,255,0.1)',
                              color: 'rgba(255,255,255,0.8)',
                              height: '20px',
                              fontSize: '0.7rem',
                            }}
                          />
                        ))}
                      </Box>
                    </Box>
                  )}

                  {pattern.advantages.length > 0 && (
                    <Box sx={{ mb: 1.5 }}>
                      <Typography variant="caption" sx={{ color: '#4ade80', display: 'block', fontWeight: 600, mb: 0.5 }}>
                        ✓ Advantages
                      </Typography>
                      {pattern.advantages.map((adv, idx) => (
                        <Typography key={idx} variant="caption" sx={{ color: 'rgba(255,255,255,0.8)', display: 'block', fontSize: '0.75rem' }}>
                          • {adv}
                        </Typography>
                      ))}
                    </Box>
                  )}

                  {pattern.disadvantages.length > 0 && (
                    <Box sx={{ mb: 1.5 }}>
                      <Typography variant="caption" sx={{ color: '#f87171', display: 'block', fontWeight: 600, mb: 0.5 }}>
                        ✗ Disadvantages
                      </Typography>
                      {pattern.disadvantages.map((dis, idx) => (
                        <Typography key={idx} variant="caption" sx={{ color: 'rgba(255,255,255,0.8)', display: 'block', fontSize: '0.75rem' }}>
                          • {dis}
                        </Typography>
                      ))}
                    </Box>
                  )}

                  {pattern.tags.length > 0 && (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {pattern.tags.map((tag, idx) => (
                        <Chip
                          key={idx}
                          label={tag}
                          size="small"
                          sx={{
                            backgroundColor: 'rgba(192,132,252,0.15)',
                            color: '#c084fc',
                            height: '18px',
                            fontSize: '0.7rem',
                          }}
                        />
                      ))}
                    </Box>
                  )}
                </CardContent>

                <CardActions sx={{ pt: 1, gap: 1 }}>
                  <Button
                    size="small"
                    onClick={() => updateFunction(pattern)}
                    sx={{
                      color: '#60a5fa',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                      flex: 1,
                    }}
                  >
                    <DrawIcon sx={{ fontSize: 16 }} />
                    Edit
                  </Button>
                  <Button
                    size="small"
                    onClick={() => deleteFunction(pattern._id)}
                    sx={{
                      color: '#f87171',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                      flex: 1,
                    }}
                  >
                    <DeleteForeverIcon sx={{ fontSize: 16 }} />
                    Delete
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
};

export default PatternsCardView;
