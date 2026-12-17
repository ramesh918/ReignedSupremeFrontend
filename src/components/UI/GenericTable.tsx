import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  TablePagination,
} from '@mui/material';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import DrawIcon from '@mui/icons-material/Draw';
import styles from '../choices/ListChoice.module.css';

type Props = {
  data: Array<Record<string, any>>;
  updateFunction: (item: any) => void;
  deleteFunction: (id: string) => void;
};

const GenericTable: React.FC<Props> = ({ data, updateFunction, deleteFunction }) => {
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(7); // Number of rows per page

  const formatLocalTime = (utcTime: string): string => {
    const date = new Date(utcTime);
    return date.toLocaleString(); // Customize the formatting options here if needed
  };

  const toTitleCase = (str: string) => {
    return str.replace(/([A-Z])/g, ' $1').replace(/^./, (match) => match.toUpperCase()).replace(/_/g, ' ');
  };

  if (data.length === 0) return null;

  const headers = Object.keys(data[0]).filter((key) => !key.toLowerCase().includes('id') && key.toLowerCase() !== '__v');

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement>, header: string) => {
    setFilters({
      ...filters,
      [header]: e.target.value,
    });
  };

  const filteredData = data.filter((item) =>
    headers.every((header) =>
      item[header]
        ?.toString()
        .toLowerCase()
        .includes(filters[header]?.toLowerCase() || '')
    )
  );

  const handleChangePage = (event: React.MouseEvent<HTMLButtonElement> | null, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0); // Reset page to 0 when rows per page changes
  };

  const paginatedData = filteredData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <>
    <TableContainer
      component={Paper}
      sx={{
        backgroundColor: '#12094f',
        color: 'white',
        marginTop: '10px',
        maxHeight: '400px', // Adjust this height as needed
        overflowY: 'auto', // Enable vertical scrolling
      }}
    >
      <Table sx={{ border: '2px solid white' }}>
        <TableHead className={styles.tableHeader}>
          <TableRow>
            {headers.map((header) => (
              <TableCell key={header} className={styles.tableHeader}>
                {toTitleCase(header)}
              </TableCell>
            ))}
            <TableCell className={styles.tableHeader}>Actions</TableCell>
          </TableRow>
          <TableRow>
            {headers.map((header) => (
              <TableCell key={`${header}-filter`} className={styles.tableCell}>
                <input
                  type="text"
                  className={styles.filterInput}
                  placeholder={`Filter ${toTitleCase(header)}`}
                  value={filters[header] || ''}
                  onChange={(e) => handleFilterChange(e, header)}
                />
              </TableCell>
            ))}
            <TableCell className={styles.tableCell}> {/* Empty cell for Actions column */} </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {paginatedData.map((item) => (
            <TableRow key={item._id} className={styles.tableRow}>
              {headers.map((header) => (
                <TableCell key={header} className={styles.tableCell}>
                {Array.isArray(item[header]) ? (
                  <div>
                    {item[header].map((value: unknown, index: number) => (
                      <li key={index}>{String(value)}</li>
                    ))}
                  </div>
                ) : (
                  header.toLowerCase().includes('time') ? formatLocalTime(item[header]) : item[header]?.toString()
                )}
              </TableCell>
              
              ))}
              <TableCell className={styles.tableCell} sx={{ whiteSpace: 'nowrap' }}>
                <Button onClick={() => updateFunction(item)} >
                  <DrawIcon fontSize="small" />
                </Button>
                <Button onClick={() => deleteFunction(item._id)} sx={{ color: 'red' }}>
                  <DeleteForeverIcon fontSize="small" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      
    </TableContainer>
    <TablePagination
    rowsPerPageOptions={[7, 14, 21]}
    component="div"
    count={filteredData.length}
    rowsPerPage={rowsPerPage}
    page={page}
    onPageChange={handleChangePage}
    onRowsPerPageChange={handleChangeRowsPerPage}
    sx={{color: 'white'}}
  />
  </>
  );
};

export default GenericTable;
