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

interface ThreatItem {
  _id: string;
  title: string;
  category: string;
  severity: string;
  status: string;
  description: string;
  mitigationPlan: string;
  impacts: string[];
  tags: string[];
}

type Props = {
  data: ThreatItem[];
  updateFunction: (item: ThreatItem) => void;
  deleteFunction: (id: string) => void;
};

const SEVERITY_COLOR: Record<string, string> = {
  Low: '#4ade80',
  Medium: '#fbbf24',
  High: '#f97316',
  Critical: '#f87171',
};

const STATUS_COLOR: Record<string, string> = {
  Identified: '#60a5fa',
  Monitoring: '#fbbf24',
  Mitigated: '#34d399',
  Resolved: '#a78bfa',
};

const CATEGORY_COLORS: Record<string, string> = {
  Financial: '#4ade80',
  Health: '#60a5fa',
  Career: '#f472b6',
  Relationship: '#fbbf24',
  Mental: '#34d399',
  External: '#a78bfa',
  Other: '#fb923c',
};

const getCardBackground = (severity?: string) => {
  switch (severity) {
    case 'Critical':
      return '#3a1515';
    case 'High':
      return '#3a2015';
    case 'Medium':
      return '#3a3520';
    case 'Low':
    default:
      return '#1f3a2f';
  }
};

const ThreatsCardView: React.FC<Props> = ({ data, updateFunction, deleteFunction }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredData = data.filter((threat) =>
    threat.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    threat.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    threat.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (data.length === 0) return null;

  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ mb: 3 }}>
        <TextField
          fullWidth
          placeholder="Search threats by title, description, or category..."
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
        {filteredData.map((threat) => {
          const bgColor = getCardBackground(threat.severity);
          const categoryColor = CATEGORY_COLORS[threat.category] || '#fbbf24';
          return (
            <Grid item xs={12} sm={6} md={4} key={threat._id}>
              <Card
                sx={{
                  backgroundColor: bgColor,
                  border: `1px solid ${SEVERITY_COLOR[threat.severity]}40`,
                  transition: 'all 0.3s ease',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: `0 8px 24px ${SEVERITY_COLOR[threat.severity]}40`,
                    borderColor: `${SEVERITY_COLOR[threat.severity]}80`,
                  },
                }}
              >
                <CardContent sx={{ flex: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 1.5, gap: 1, flexWrap: 'wrap' }}>
                    <Typography
                      variant="h6"
                      component="div"
                      sx={{
                        color: SEVERITY_COLOR[threat.severity],
                        fontWeight: 600,
                        fontSize: '1.1rem',
                        wordBreak: 'break-word',
                        flex: 1,
                      }}
                    >
                      {threat.title}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', gap: 1, mb: 1.5, flexWrap: 'wrap' }}>
                    <Chip
                      label={threat.category}
                      size="small"
                      sx={{
                        backgroundColor: `${categoryColor}30`,
                        color: categoryColor,
                        fontWeight: 500,
                      }}
                    />
                    <Chip
                      label={threat.severity}
                      size="small"
                      sx={{
                        backgroundColor: `${SEVERITY_COLOR[threat.severity]}30`,
                        color: SEVERITY_COLOR[threat.severity],
                        fontWeight: 500,
                      }}
                    />
                    <Chip
                      label={threat.status}
                      size="small"
                      sx={{
                        backgroundColor: `${STATUS_COLOR[threat.status]}30`,
                        color: STATUS_COLOR[threat.status],
                        fontWeight: 500,
                      }}
                    />
                  </Box>

                  {threat.description && (
                    <Typography
                      variant="body2"
                      sx={{
                        color: 'rgba(255,255,255,0.8)',
                        mb: 1.5,
                        minHeight: '40px',
                        lineHeight: 1.5,
                      }}
                    >
                      {threat.description}
                    </Typography>
                  )}

                  {threat.mitigationPlan && (
                    <Box sx={{ mb: 1.5 }}>
                      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', display: 'block', fontWeight: 600, mb: 0.5 }}>
                        Mitigation Plan
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)', display: 'block', fontSize: '0.8rem' }}>
                        {threat.mitigationPlan}
                      </Typography>
                    </Box>
                  )}

                  {threat.impacts.length > 0 && (
                    <Box sx={{ mb: 1.5 }}>
                      <Typography variant="caption" sx={{ color: '#f87171', display: 'block', fontWeight: 600, mb: 0.5 }}>
                        ⚠ Impacts
                      </Typography>
                      {threat.impacts.map((impact, idx) => (
                        <Typography key={idx} variant="caption" sx={{ color: 'rgba(255,255,255,0.8)', display: 'block', fontSize: '0.75rem' }}>
                          • {impact}
                        </Typography>
                      ))}
                    </Box>
                  )}

                  {threat.tags.length > 0 && (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {threat.tags.map((tag, idx) => (
                        <Chip
                          key={idx}
                          label={tag}
                          size="small"
                          sx={{
                            backgroundColor: 'rgba(168,85,247,0.15)',
                            color: '#a78bfa',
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
                    onClick={() => updateFunction(threat)}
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
                    onClick={() => deleteFunction(threat._id)}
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

export default ThreatsCardView;
