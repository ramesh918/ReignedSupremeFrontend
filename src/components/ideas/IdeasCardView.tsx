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

interface IdeaItem {
  _id: string;
  title: string;
  category: string;
  priority: string;
  status: string;
  description: string;
  actionPlan: string;
  benefits: string[];
  tags: string[];
}

type Props = {
  data: IdeaItem[];
  updateFunction: (item: IdeaItem) => void;
  deleteFunction: (id: string) => void;
};

const PRIORITY_COLOR: Record<string, string> = {
  Low: '#4ade80',
  Medium: '#fbbf24',
  High: '#f87171',
};

const STATUS_COLOR: Record<string, string> = {
  Raw: '#94a3b8',
  Exploring: '#60a5fa',
  InProgress: '#fbbf24',
  Implemented: '#4ade80',
  Discarded: '#f87171',
};

const CATEGORY_COLORS: Record<string, string> = {
  Business: '#4ade80',
  Personal: '#60a5fa',
  Tech: '#f472b6',
  Creative: '#fbbf24',
  Health: '#34d399',
  Finance: '#a78bfa',
  Other: '#fb923c',
};

const getCardBackground = (priority?: string) => {
  switch (priority) {
    case 'High':
      return '#3a1f1f';
    case 'Medium':
      return '#3a3520';
    case 'Low':
    default:
      return '#1f3a2f';
  }
};

const IdeasCardView: React.FC<Props> = ({ data, updateFunction, deleteFunction }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredData = data.filter((idea) =>
    idea.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    idea.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    idea.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (data.length === 0) return null;

  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ mb: 3 }}>
        <TextField
          fullWidth
          placeholder="Search ideas by title, description, or category..."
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
        {filteredData.map((idea) => {
          const bgColor = getCardBackground(idea.priority);
          const categoryColor = CATEGORY_COLORS[idea.category] || '#fbbf24';
          return (
            <Grid item xs={12} sm={6} md={4} key={idea._id}>
              <Card
                sx={{
                  backgroundColor: bgColor,
                  border: `1px solid ${PRIORITY_COLOR[idea.priority]}40`,
                  transition: 'all 0.3s ease',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: `0 8px 24px ${PRIORITY_COLOR[idea.priority]}40`,
                    borderColor: `${PRIORITY_COLOR[idea.priority]}80`,
                  },
                }}
              >
                <CardContent sx={{ flex: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 1.5, gap: 1, flexWrap: 'wrap' }}>
                    <Typography
                      variant="h6"
                      component="div"
                      sx={{
                        color: PRIORITY_COLOR[idea.priority],
                        fontWeight: 600,
                        fontSize: '1.1rem',
                        wordBreak: 'break-word',
                        flex: 1,
                      }}
                    >
                      {idea.title}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', gap: 1, mb: 1.5, flexWrap: 'wrap' }}>
                    <Chip
                      label={idea.category}
                      size="small"
                      sx={{
                        backgroundColor: `${categoryColor}30`,
                        color: categoryColor,
                        fontWeight: 500,
                      }}
                    />
                    <Chip
                      label={idea.priority}
                      size="small"
                      sx={{
                        backgroundColor: `${PRIORITY_COLOR[idea.priority]}30`,
                        color: PRIORITY_COLOR[idea.priority],
                        fontWeight: 500,
                      }}
                    />
                    <Chip
                      label={idea.status}
                      size="small"
                      sx={{
                        backgroundColor: `${STATUS_COLOR[idea.status]}30`,
                        color: STATUS_COLOR[idea.status],
                        fontWeight: 500,
                      }}
                    />
                  </Box>

                  {idea.description && (
                    <Typography
                      variant="body2"
                      sx={{
                        color: 'rgba(255,255,255,0.8)',
                        mb: 1.5,
                        minHeight: '40px',
                        lineHeight: 1.5,
                      }}
                    >
                      {idea.description}
                    </Typography>
                  )}

                  {idea.actionPlan && (
                    <Box sx={{ mb: 1.5 }}>
                      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', display: 'block', fontWeight: 600, mb: 0.5 }}>
                        Action Plan
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)', display: 'block', fontSize: '0.8rem' }}>
                        {idea.actionPlan}
                      </Typography>
                    </Box>
                  )}

                  {idea.benefits.length > 0 && (
                    <Box sx={{ mb: 1.5 }}>
                      <Typography variant="caption" sx={{ color: '#4ade80', display: 'block', fontWeight: 600, mb: 0.5 }}>
                        ✓ Benefits
                      </Typography>
                      {idea.benefits.map((benefit, idx) => (
                        <Typography key={idx} variant="caption" sx={{ color: 'rgba(255,255,255,0.8)', display: 'block', fontSize: '0.75rem' }}>
                          • {benefit}
                        </Typography>
                      ))}
                    </Box>
                  )}

                  {idea.tags.length > 0 && (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {idea.tags.map((tag, idx) => (
                        <Chip
                          key={idx}
                          label={tag}
                          size="small"
                          sx={{
                            backgroundColor: 'rgba(251,191,36,0.15)',
                            color: '#fbbf24',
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
                    onClick={() => updateFunction(idea)}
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
                    onClick={() => deleteFunction(idea._id)}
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

export default IdeasCardView;
