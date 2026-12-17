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
import moment from 'moment';

interface LearningItem {
  _id: string;
  title: string;
  learningType: string;
  content: string;
  keyInsights: string[];
  actionItems: string[];
  tags: string[];
  createdAt: string;
}

type Props = {
  data: LearningItem[];
  updateFunction: (item: LearningItem) => void;
  deleteFunction: (id: string) => void;
};

const TYPE_COLORS: Record<string, string> = {
  'Self-Reflection': '#60a5fa',
  'From Mistakes': '#f87171',
  'From Others': '#fbbf24',
  'Self-Improvement': '#4ade80',
};

const getCardBackground = (learningType?: string) => {
  switch (learningType) {
    case 'From Mistakes':
      return '#3a1f1f';
    case 'From Others':
      return '#3a3520';
    case 'Self-Improvement':
      return '#1f3a2f';
    case 'Self-Reflection':
    default:
      return '#1f2a3a';
  }
};

const LearningsCardView: React.FC<Props> = ({ data, updateFunction, deleteFunction }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredData = data.filter((learning) =>
    learning.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    learning.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    learning.learningType.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (data.length === 0) return null;

  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ mb: 3 }}>
        <TextField
          fullWidth
          placeholder="Search learnings by title, content, or type..."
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
        {filteredData.map((learning) => {
          const bgColor = getCardBackground(learning.learningType);
          const typeColor = TYPE_COLORS[learning.learningType];
          return (
            <Grid item xs={12} sm={6} md={4} key={learning._id}>
              <Card
                sx={{
                  backgroundColor: bgColor,
                  border: `1px solid ${typeColor}40`,
                  transition: 'all 0.3s ease',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: `0 8px 24px ${typeColor}40`,
                    borderColor: `${typeColor}80`,
                  },
                }}
              >
                <CardContent sx={{ flex: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 1.5, gap: 1, flexWrap: 'wrap' }}>
                    <Typography
                      variant="h6"
                      component="div"
                      sx={{
                        color: typeColor,
                        fontWeight: 600,
                        fontSize: '1.1rem',
                        wordBreak: 'break-word',
                        flex: 1,
                      }}
                    >
                      {learning.title}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', gap: 1, mb: 1.5, flexWrap: 'wrap' }}>
                    <Chip
                      label={learning.learningType}
                      size="small"
                      sx={{
                        backgroundColor: `${typeColor}30`,
                        color: typeColor,
                        fontWeight: 500,
                      }}
                    />
                    <Chip
                      label={moment(learning.createdAt).format('MMM DD, YYYY')}
                      size="small"
                      sx={{
                        backgroundColor: 'rgba(255,255,255,0.1)',
                        color: 'rgba(255,255,255,0.7)',
                        fontWeight: 500,
                        fontSize: '0.75rem',
                      }}
                    />
                  </Box>

                  {learning.content && (
                    <Typography
                      variant="body2"
                      sx={{
                        color: 'rgba(255,255,255,0.8)',
                        mb: 1.5,
                        minHeight: '40px',
                        lineHeight: 1.5,
                      }}
                    >
                      {learning.content}
                    </Typography>
                  )}

                  {learning.keyInsights.length > 0 && (
                    <Box sx={{ mb: 1.5 }}>
                      <Typography variant="caption" sx={{ color: '#60a5fa', display: 'block', fontWeight: 600, mb: 0.5 }}>
                        💡 Key Insights
                      </Typography>
                      {learning.keyInsights.map((insight, idx) => (
                        <Typography key={idx} variant="caption" sx={{ color: 'rgba(255,255,255,0.8)', display: 'block', fontSize: '0.75rem' }}>
                          • {insight}
                        </Typography>
                      ))}
                    </Box>
                  )}

                  {learning.actionItems.length > 0 && (
                    <Box sx={{ mb: 1.5 }}>
                      <Typography variant="caption" sx={{ color: '#4ade80', display: 'block', fontWeight: 600, mb: 0.5 }}>
                        ✓ Action Items
                      </Typography>
                      {learning.actionItems.map((action, idx) => (
                        <Typography key={idx} variant="caption" sx={{ color: 'rgba(255,255,255,0.8)', display: 'block', fontSize: '0.75rem' }}>
                          • {action}
                        </Typography>
                      ))}
                    </Box>
                  )}

                  {learning.tags.length > 0 && (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {learning.tags.map((tag, idx) => (
                        <Chip
                          key={idx}
                          label={tag}
                          size="small"
                          sx={{
                            backgroundColor: 'rgba(96,165,250,0.15)',
                            color: '#60a5fa',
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
                    onClick={() => updateFunction(learning)}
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
                    onClick={() => deleteFunction(learning._id)}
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

export default LearningsCardView;
