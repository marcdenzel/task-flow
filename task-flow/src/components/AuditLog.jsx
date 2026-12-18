import { useCallback, useEffect, useState } from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';

import dayjs from 'dayjs';

import Alert from '@mui/material/Alert';
import { auditLogApi } from '../services/api.js';

export default function AuditLog() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal] = useState(0);

  const maxPage = Math.max(0, Math.ceil((total || 0) / rowsPerPage) - 1);
  const currentPage = Math.min(page, maxPage);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await auditLogApi.getAll({
        page: currentPage + 1,
        limit: rowsPerPage,
      });
      const next = Array.isArray(data?.logs) ? data.logs : [];
      setLogs(next);
      setTotal(Number(data?.total) || 0);
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not load audit logs');
    } finally {
      setLoading(false);
    }
  }, [currentPage, rowsPerPage]);

  useEffect(() => {
    const bootstrap = async () => {
      await loadLogs();
    };
    void bootstrap();
  }, [loadLogs]);

  const handlePageChange = (_, nextPage) => {
    setPage(nextPage);
    if (nextPage > maxPage) setPage(maxPage);
  };
  const handleRowsChange = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const initialLoading = loading && logs.length === 0;

  if (initialLoading) {
    return (
      <Box sx={{ display: 'grid', placeItems: 'center', minHeight: 240 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%' }}>
      <Stack direction="row" sx={{ justifyContent: 'flex-end', mb: 2 }}>
        <Button variant="outlined" onClick={loadLogs} disabled={loading}>
          Refresh
        </Button>
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper variant="outlined" sx={{ overflow: 'hidden', my: 2 }}>
        <TableContainer sx={{ overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell minWidth={0}>Name</TableCell>
                <TableCell minWidth={0}>Role</TableCell>
                <TableCell minWidth={0}>Action</TableCell>
                <TableCell sx={{ minWidth: 160 }}>Time</TableCell>
                <TableCell sx={{ minWidth: 180 }}>IP Address</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {logs.length > 0 ? (
                logs.map((log) => (
                  <TableRow key={log._id || log.id} hover>
                    <TableCell sx={{ minWidth: 0, fontWeight: 500 }}>
                      {log.name || 'unknown'}
                    </TableCell>
                    <TableCell sx={{ minWidth: 0 }}>{log.role || 'unknown'}</TableCell>
                    <TableCell sx={{ minWidth: 0 }}>{log.action || 'unknown'}</TableCell>
                    <TableCell sx={{ minWidth: 0 }}>
                      {log.createdAt
                        ? dayjs(log.createdAt).format('MMM D, YYYY · h:mm A')
                        : '—'}
                    </TableCell>
                    <TableCell
                      sx={{
                        minWidth: 180,
                        maxWidth: 320,
                        fontFamily: 'monospace',
                        fontSize: 12,
                        wordBreak: 'break-all',
                      }}
                    >
                      <Box component="span" title={log.ip || 'unknown'}>
                        {log.ip || 'unknown'}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} sx={{ textAlign: 'center', color: 'text.secondary', py: 2 }}>
                    No audit records yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {total > 0 && (
          <TablePagination
            component="div"
            count={total}
            page={currentPage}
            rowsPerPage={rowsPerPage}
            rowsPerPageOptions={[5, 10, 25]}
            onPageChange={handlePageChange}
            onRowsPerPageChange={handleRowsChange}
            labelDisplayedRows={({ from, to, count }) => `${from}-${to} of ${count}`}
          />
        )}
      </Paper>
    </Box>
  );
}
