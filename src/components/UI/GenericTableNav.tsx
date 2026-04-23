import React, { useState } from "react";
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
  Tooltip,
} from "@mui/material";
import DeleteForeverIcon from "@mui/icons-material/DeleteForever";
import DrawIcon from "@mui/icons-material/Draw";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import styles from "../choices/ListChoice.module.css";

type Props = {
  data: Array<Record<string, any>>;
  updateFunction: (item: any) => void;
  deleteFunction: (id: string) => void;
  navFunction: (id: string) => void;
  planFunction?: (id: string) => void;
  viewPlanFunction?: (id: string) => void;
};

const GenericTableNav: React.FC<Props> = ({
  data,
  updateFunction,
  deleteFunction,
  navFunction,
  planFunction,
  viewPlanFunction,
}) => {
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(7);

  const formatLocalTime = (utcTime: string): string => {
    const date = new Date(utcTime);
    return date.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const toTitleCase = (str: string) => {
    return str
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (match) => match.toUpperCase())
      .replace(/_/g, " ");
  };

  if (data.length === 0) {
    return (
      <div
        style={{
          textAlign: "center",
          padding: "40px 20px",
          color: "rgba(255,255,255,0.35)",
          fontSize: "14px",
          border: "1px dashed rgba(255,255,255,0.1)",
          borderRadius: "8px",
          marginTop: "12px",
        }}
      >
        No records found. Click the Add button to get started.
      </div>
    );
  }

  const allHeaders = Object.keys(data[0]).filter(
    (key) => !key.toLowerCase().includes("id") && key.toLowerCase() !== "__v"
  );
  const headers = allHeaders.filter((key) => key !== "status");
  if (allHeaders.includes("status")) {
    headers.push("status");
  }

  const handleFilterChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    header: string
  ) => {
    setFilters({ ...filters, [header]: e.target.value });
    setPage(0);
  };

  const filteredData = data.filter((item) =>
    headers.every((header) =>
      item[header]
        ?.toString()
        .toLowerCase()
        .includes(filters[header]?.toLowerCase() || "")
    )
  );

  const handleChangePage = (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const paginatedData = filteredData.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const getStatusStyle = (status: string) => {
    const s = status?.toLowerCase();
    if (s === "done" || s === "completed")
      return { color: "#4ade80", fontWeight: 600 };
    if (s === "inprogress" || s === "in progress" || s === "in-progress")
      return { color: "#60a5fa", fontWeight: 600 };
    if (s === "todo" || s === "to do" || s === "not started")
      return { color: "#94a3b8", fontWeight: 500 };
    return { color: "#e2e8f0" };
  };

  return (
    <>
      <TableContainer
        component={Paper}
        sx={{
          backgroundColor: "#0d0a3a",
          marginTop: "12px",
          maxHeight: "420px",
          overflowY: "auto",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: "8px",
          boxShadow: "0 4px 24px rgba(0,0,0,0.4)",
        }}
      >
        <Table stickyHeader sx={{ minWidth: 500 }}>
          <TableHead>
            <TableRow>
              {headers.map((header) => (
                <TableCell key={header} className={styles.tableHeader}>
                  {toTitleCase(header)}
                </TableCell>
              ))}
              <TableCell className={styles.tableHeader} sx={{ minWidth: 90 }}>
                Actions
              </TableCell>
            </TableRow>
            <TableRow>
              {headers.map((header) => (
                <TableCell
                  key={`${header}-filter`}
                  sx={{
                    backgroundColor: "#0a0830",
                    padding: "4px 12px !important",
                    borderBottom: "1px solid rgba(255,255,255,0.08) !important",
                  }}
                >
                  <input
                    type="text"
                    className={styles.filterInput}
                    placeholder={`Filter...`}
                    value={filters[header] || ""}
                    onChange={(e) => handleFilterChange(e, header)}
                  />
                </TableCell>
              ))}
              <TableCell
                sx={{
                  backgroundColor: "#0a0830",
                  borderBottom: "1px solid rgba(255,255,255,0.08) !important",
                }}
              />
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedData.map((item) => (
              <TableRow key={item._id} className={styles.tableRow}>
                {headers.map((header, index) => (
                  <TableCell key={header} className={styles.tableCell}>
                    {index === 0 ? (
                      <Tooltip title="Open" placement="top">
                        <a
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            navFunction(item._id);
                          }}
                          style={{
                            color: "#a5b4fc",
                            fontWeight: 600,
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px",
                          }}
                        >
                          {header.toLowerCase().includes("date")
                            ? formatLocalTime(item[header])
                            : item[header]?.toString()}
                          <OpenInNewIcon sx={{ fontSize: 13, opacity: 0.6 }} />
                        </a>
                      </Tooltip>
                    ) : header === "status" ? (
                      <span style={getStatusStyle(item[header]?.toString())}>
                        {item[header]?.toString()}
                      </span>
                    ) : (
                      <span style={{ color: "#cbd5e1" }}>
                        {header.toLowerCase().includes("date")
                          ? formatLocalTime(item[header])
                          : item[header]?.toString()}
                      </span>
                    )}
                  </TableCell>
                ))}
                <TableCell
                  className={styles.tableCell}
                  sx={{ whiteSpace: "nowrap", padding: "4px 8px !important" }}
                >
                  <Tooltip title="Edit" placement="top">
                    <Button
                      onClick={() => updateFunction(item)}
                      sx={{
                        minWidth: 0,
                        padding: "5px",
                        color: "#60a5fa",
                        "&:hover": { backgroundColor: "rgba(96,165,250,0.1)" },
                      }}
                    >
                      <DrawIcon fontSize="small" />
                    </Button>
                  </Tooltip>
                  <Tooltip title="Delete" placement="top">
                    <Button
                      onClick={() => deleteFunction(item._id)}
                      sx={{
                        minWidth: 0,
                        padding: "5px",
                        color: "#f87171",
                        "&:hover": { backgroundColor: "rgba(248,113,113,0.1)" },
                      }}
                    >
                      <DeleteForeverIcon fontSize="small" />
                    </Button>
                  </Tooltip>
                  {planFunction && (
                    <Tooltip title="Plan 3 Months" placement="top">
                      <Button
                        onClick={() => planFunction(item._id)}
                        sx={{
                          minWidth: 0,
                          padding: "5px",
                          color: "#a78bfa",
                          "&:hover": { backgroundColor: "rgba(167,139,250,0.1)" },
                        }}
                      >
                        <CalendarMonthIcon fontSize="small" />
                      </Button>
                    </Tooltip>
                  )}
                  {viewPlanFunction && (
                    <Tooltip title="View Plan" placement="top">
                      <Button
                        onClick={() => viewPlanFunction(item._id)}
                        sx={{
                          minWidth: 0,
                          padding: "5px",
                          color: "#34d399",
                          "&:hover": { backgroundColor: "rgba(52,211,153,0.1)" },
                        }}
                      >
                        <AccountTreeIcon fontSize="small" />
                      </Button>
                    </Tooltip>
                  )}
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
        sx={{
          color: "rgba(255,255,255,0.55)",
          "& .MuiTablePagination-select": { color: "rgba(255,255,255,0.7)" },
          "& .MuiTablePagination-selectIcon": {
            color: "rgba(255,255,255,0.5)",
          },
          "& .MuiIconButton-root": { color: "rgba(255,255,255,0.5)" },
          "& .MuiIconButton-root.Mui-disabled": {
            color: "rgba(255,255,255,0.2)",
          },
        }}
      />
    </>
  );
};

export default GenericTableNav;
