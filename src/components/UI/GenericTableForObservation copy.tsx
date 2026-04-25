import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardActions,
  IconButton,
  Typography,
  Grid,
  TextField,
  Box,
  Button,
  Pagination,
} from '@mui/material';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import DrawIcon from '@mui/icons-material/Draw';

type Props = {
  data: Array<Record<string, any>>;
  updateFunction: (item: any) => void;
  deleteFunction: (id: string) => void;
};

const GenericCardsForObservation: React.FC<Props> = ({ data, updateFunction, deleteFunction }) => {
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const cardsPerPage = 1;

  const formatLocalTime = (utcTime: string): string => {
    const date = new Date(utcTime);
    return date.toLocaleString(); // Customize the formatting options here if needed
  };

  const toTitleCase = (str: string) => {
    return str
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, (match) => match.toUpperCase())
      .replace(/_/g, ' ');
  };

  const headers = Object.keys(data[0] || {}).filter(
    (key) => !key.toLowerCase().includes('id') && key.toLowerCase() !== '__v'
  );

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement>, header: string) => {
    setFilters({
      ...filters,
      [header]: e.target.value,
    });
  };

  const filteredData = data.filter((item) =>
    headers.every((header) =>
      item[header]?.toString().toLowerCase().includes(filters[header]?.toLowerCase() || '')
    )
  );

  const paginatedData = filteredData.slice((page - 1) * cardsPerPage, page * cardsPerPage);

  const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => {
    setPage(value);
  };

  if (data.length === 0) return null;

  return (
    <Box sx={{ marginTop: '10px' }}>
      <Box sx={{ marginBottom: '20px', backgroundColor:'white' }}>
        <Grid container spacing={2}>
          {headers.map((header) => (
            <Grid item xs={12} sm={6} md={4} key={header}>
              <TextField
                label={`Filter ${toTitleCase(header)}`}
                variant="outlined"
                fullWidth
                value={filters[header] || ''}
                onChange={(e) => handleFilterChange(e, header)}
                sx={{ backgroundColor:'white' }}
              />
            </Grid>
          ))}
        </Grid>
      </Box>
      <Grid container spacing={3}>
        {paginatedData.map((item) => (
          <Grid item xs={12} key={item._id}>
            <Card sx={{ position: 'relative', backgroundColor: 'white', color: 'black', padding: '20px' }}>
              <CardActions
                sx={{
                  position: 'absolute',
                  top: 0,
                  right: 0,
                }}
              >
                <IconButton
                  onClick={() => updateFunction(item)}
                  sx={{ color: 'blue' }}
                >
                  <DrawIcon />
                </IconButton>
                <IconButton
                  onClick={() => deleteFunction(item._id)}
                  sx={{ color: 'red' }}
                >
                  <DeleteForeverIcon />
                </IconButton>
              </CardActions>
              <CardContent>
                {headers.map((header) => (
                  <Typography
                    key={header}
                    variant="body1"
                    sx={{ marginBottom: '12px' }}
                  >
                    <strong>{toTitleCase(header)}:</strong>{' '}
                    {Array.isArray(item[header]) ? (
                      <ul>
                        {item[header].map((value, index) => (
                          <li key={index}>{value.toString()}</li>
                        ))}
                      </ul>
                    ) : header.toLowerCase().includes('time') ? (
                      formatLocalTime(item[header])
                    ) : (
                      item[header]?.toString()
                    )}
                  </Typography>
                ))}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
      <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
        <Pagination
          count={Math.ceil(filteredData.length / cardsPerPage)}
          page={page}
          onChange={handlePageChange}
          color="primary"
        />
      </Box>
    </Box>
  );
};

export default GenericCardsForObservation;
