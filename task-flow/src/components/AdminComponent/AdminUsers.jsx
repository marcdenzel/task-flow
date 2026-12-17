import {
  useCallback, useEffect, useMemo, useState,
} from 'react';

import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import SearchIcon from '@mui/icons-material/Search';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Chip from '@mui/material/Chip';
import InputAdornment from '@mui/material/InputAdornment';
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
import { useTeams } from '../../context/TeamsContext.jsx';
import { formatRole, roleColor, roleRank } from '../../utils/formatRole.js';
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
  const [searchQuery, setSearchQuery] = useState('');

  const { teams } = useTeams();

  // Available departments drawn from existing users and teams so the create-user
  // combobox lists real choices while still allowing free text / Unassigned.
  const departments = useMemo(() => {
    const set = new Set();
    users.forEach((u) => {
      if (u.department) set.add(u.department);
    });
    teams.forEach((t) => {
      if (t.department) set.add(t.department);
    });
    return [...set].sort();
  }, [users, teams]);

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

  const needle = String(searchQuery).toLowerCase().trim();

  const filteredUsers = useMemo(() => {
    if (!needle) return users;

    return users.filter((u) => {
      const haystack = [
        u.username,
        u.email,
        u.department,
        u.role,
        u.status,
      ]
        .map((v) => String(v || ''))
        .join(' ')
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [users, needle]);

  const sortedUsers = useMemo(() => {
    const list = [...filteredUsers];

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
  }, [filteredUsers, sortBy]);

  const maxPage = Math.max(0, Math.ceil(sortedUsers.length / rowsPerPage) - 1);
  const currentPage = Math.min(page, maxPage);

  const visibleUsers = sortedUsers.slice(
    currentPage * rowsPerPage,
    currentPage * rowsPerPage + rowsPerPage,
  );

  if (loading) {
    return (
      <Box sx={{ display: 'grid', placeItems: 'center', minHeight: 240 }}>
        <CircularProgress />
      </Box>
    );
  }

  const content =
    users.length === 0 ? (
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
    ) : filteredUsers.length === 0 ? (
      <Paper
        variant="outlined"
        sx={{
          p: 4,
          textAlign: 'center',
          borderRadius: 3,
          my: 2,
        }}
      >
        <Typography variant="h6">No users match your search</Typography>
        <Box sx={{ mt: 2, display: 'flex', gap: 1, justifyContent: 'center' }}>
          <Button
            variant="outlined"
            onClick={() => {
              setSearchQuery('');
              setPage(0);
            }}
          >
            Clear search
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setCreateOpen(true)}
          >
            Create user
          </Button>
        </Box>
      </Paper>
    ) : (
      <Paper variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden', my: 2 }}>
        <TableContainer sx={{ overflowX: 'auto' }}>
          <Table size="small" sx={{ minWidth: 720 }}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Username</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Department</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Role</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>Actions</TableCell>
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
                      color={roleColor(u.role)}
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
          page={currentPage}
          rowsPerPage={rowsPerPage}
          rowsPerPageOptions={[5, 10, 25]}
          onPageChange={(_, next) => {
            setPage(next);
            if (next > maxPage) setPage(maxPage);
          }}
          onRowsPerPageChange={(event) => {
            setRowsPerPage(parseInt(event.target.value, 10));
            setPage(0);
          }}
        />
      </Paper>
    );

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
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center', width: '100' }}>
          <TextField
            select
            size="small"
            label="Sort by"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            sx={{ minWidth: 160, flexShrink: 0 }}
          >
            <MenuItem value="role">Role</MenuItem>
            <MenuItem value="name">Username (A–Z)</MenuItem>
          </TextField>
          <TextField
            size="small"
            placeholder="Search users…"
            value={searchQuery}
            onChange={(event) => {
              setSearchQuery(event.target.value);
              setPage(0);
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
                'aria-label': 'Search users',
              },
            }}
            sx={{
              minWidth: { xs: 0, sm: 220 },
              flex: 1,
            }}
          />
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
        </Box>
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {content}

      <CreateUserDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={handleCreated}
        departments={departments}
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
