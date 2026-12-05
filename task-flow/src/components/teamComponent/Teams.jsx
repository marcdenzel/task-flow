import { useMemo, useState } from 'react';

import AddIcon from '@mui/icons-material/Add';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Chip from '@mui/material/Chip';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { useAuth } from '../../auth/AuthContext.jsx';
import { useTeams } from '../../context/TeamsContext.jsx';
import CreateTeam from './CreateTeam.jsx';


function Teams() {
  const { user: currentUser } = useAuth();
  const { teams, loading, error, refreshTeams } = useTeams();
  const canManage = currentUser?.role === 'admin';

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [sortBy, setSortBy] = useState('name');
  const [createOpen, setCreateOpen] = useState(false);

  const handleRefresh = () => {
    setPage(0);
    refreshTeams();
  };

  const handleCreated = () => {
    setCreateOpen(false);
    setPage(0);
    refreshTeams();
  };

  const sortedTeams = useMemo(() => {
    const list = [...teams];

    return list.sort((a, b) =>
      (a.name || '').localeCompare(b.name || '', undefined, {
        sensitivity: 'base',
      }),
    );
  }, [teams]);

  const visibleTeams = sortedTeams.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage,
  );

  if (loading) {
    return (
      <Box sx={{ display: 'grid', placeItems: 'center', minHeight: 240 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%', maxWidth: 1000, mx: 'auto' }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 2,
          gap: 1.5,
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          Teams
        </Typography>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <TextField
            select
            size="small"
            label="Sort by"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            sx={{ minWidth: 160 }}
            disabled={sortBy === 'name'}
          >
            <MenuItem value="name">Team name (A–Z)</MenuItem>
          </TextField>
          <Button variant="outlined" onClick={handleRefresh}>
            Refresh
          </Button>
          {canManage && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setCreateOpen(true)}
            >
              Create team
            </Button>
          )}
        </Stack>
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {teams.length === 0 ? (
        <Paper
          variant="outlined"
          sx={{
            p: 4,
            textAlign: 'center',
            borderRadius: 3,
            my: 2,
          }}
        >
          <Typography variant="h6">No teams found</Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Create the first team to get started.
          </Typography>
          {canManage && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              sx={{ mt: 2 }}
              onClick={() => setCreateOpen(true)}
            >
              Create team
            </Button>
          )}
        </Paper>
      ) : (
        <Paper variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden', my: 2 }}>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Team</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Department</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Team Leader</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Availability</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {visibleTeams.map((t) => {
                  const isAvailable = t.isAvailable !== false;
                  const leaderName = t.leader?.username || '—';
                  return (
                    <TableRow key={t._id || t.id} hover>
                      <TableCell sx={{ fontWeight: 600, minWidth: 0 }}>
                        {t.name}
                      </TableCell>
                      <TableCell sx={{ minWidth: 0 }}>
                        {t.department || 'Unassigned'}
                      </TableCell>
                      <TableCell sx={{ minWidth: 0 }}>{leaderName}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={isAvailable ? 'Available' : 'Unavailable'}
                          color={isAvailable ? 'success' : 'default'}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            component="div"
            count={sortedTeams.length}
            page={page}
            rowsPerPage={rowsPerPage}
            rowsPerPageOptions={[5, 10, 25]}
            onPageChange={(_, next) => setPage(next)}
            onRowsPerPageChange={(event) => {
              setRowsPerPage(parseInt(event.target.value, 10));
              setPage(0);
            }}
          />
        </Paper>
      )}

      {canManage && (
        <CreateTeam
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          onCreated={handleCreated}
        />
      )}
    </Box>
  );
}

export default Teams;
