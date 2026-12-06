import {
  useCallback, useEffect, useMemo, useState,
} from 'react';

import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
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

import { usersApi } from '../../services/api.js';
import { formatRole, roleRank } from '../../utils/formatRole.js';
import CreateUserDialog from './AddUsers.jsx';
import EditUserDialog from './EditUser.jsx';


function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [sortBy, setSortBy] = useState('role');
  const [createOpen, setCreateOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await usersApi.getAllUser();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not load users');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const bootstrap = async () => {
      await loadUsers();
    };
    void bootstrap();
  }, [loadUsers]);

  const handleRefresh = () => {
    setLoading(true);
    setError('');
    setPage(0);
    loadUsers();
  };

  const handleCreated = () => {
    setCreateOpen(false);
    loadUsers();
  };

  const sortedUsers = useMemo(() => {
    const list = [...users];

    if (sortBy === 'name') {
      return list.sort((a, b) =>
        (a.username || '').localeCompare(b.username || '', undefined, {
          sensitivity: 'base',
        }),
      );
    }

    return list.sort((a, b) => {
      const rankDiff = roleRank(a.role) - roleRank(b.role);
      if (rankDiff) return rankDiff;

      return (a.username || '').localeCompare(b.username || '', undefined, {
        sensitivity: 'base',
      });
    });
  }, [users, sortBy]);

  const visibleUsers = sortedUsers.slice(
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
          Users
        </Typography>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <TextField
            select
            size="small"
            label="Sort by"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            sx={{ minWidth: 160 }}
          >
            <MenuItem value="role">Role</MenuItem>
            <MenuItem value="name">Username (A–Z)</MenuItem>
          </TextField>
          <Button variant="outlined" onClick={handleRefresh}>
            Refresh
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setCreateOpen(true)}
          >
            Create user
          </Button>
        </Stack>
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {users.length === 0 ? (
        <Paper
          variant="outlined"
          sx={{
            p: 4,
            textAlign: 'center',
            borderRadius: 3,
            my: 2,
          }}
        >
          <Typography variant="h6">No users found</Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Create the first user to get started.
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            sx={{ mt: 2 }}
            onClick={() => setCreateOpen(true)}
          >
            Create user
          </Button>
        </Paper>
      ) : (
        <Paper variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden', my: 2 }}>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Username</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Department</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Role</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 700, align: 'center' }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {visibleUsers.map((u) => (
                  <TableRow key={u._id} hover>
                    <TableCell sx={{ fontWeight: 600, minWidth: 0 }}>
                      {u.username}
                    </TableCell>
                    <TableCell sx={{ minWidth: 0 }}>
                      {u.department || 'Unassigned'}
                    </TableCell>
                    <TableCell sx={{ minWidth: 0 }}>
                      <Chip
                        size="small"
                        label={formatRole(u.role)}
                        color={
                          u.role === 'admin'
                            ? 'primary'
                            : u.role === 'team_leader'
                              ? 'secondary'
                              : 'default'
                        }
                        sx={{ textTransform: 'capitalize', fontSize: 11.5 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={formatRole(u.status || 'employed')}
                        color={
                          (u.status || 'employed') === 'resigned'
                            ? 'default'
                            : 'success'
                        }
                        sx={{ textTransform: 'capitalize', fontSize: 11.5 }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Button
                        size="small"
                        startIcon={<EditIcon fontSize="small" />}
                        onClick={() => setEditUser(u)}
                        sx={{ px: 0.75 }}
                      >
                        Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            component="div"
            count={sortedUsers.length}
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

      <CreateUserDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={handleCreated}
      />

      {editUser && (
        <EditUserDialog
          key={editUser._id || editUser.id}
          open
          user={editUser}
          onClose={() => setEditUser(null)}
          onUpdated={() => {
            setEditUser(null);
            loadUsers();
          }}
        />
      )}
    </Box>
  );
}

export default AdminUsers;
