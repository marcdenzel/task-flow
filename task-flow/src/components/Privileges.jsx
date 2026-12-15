import {
  useCallback, useEffect, useMemo, useState,
} from 'react';

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Paper,
  Radio,
  RadioGroup,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';

import { usersApi } from '../services/api.js';
import { userApiExtensions } from '../services/api.js';
import {
  PRIVILEGE_KEYS,
  effectivePrivileges,
} from '../utils/privileges.js';
import { formatRole, roleColor } from '../utils/formatRole.js';
const PRIVILEGE_META = {
  viewAllBoards: {
    label: 'View all boards',
    description: 'See every department Kanban board, not just their own.',
  },
  viewAllTeams: {
    label: 'View all teams',
    description: 'See every team in the sidebar and Teams page, not just teams they lead or belong to.',
  },
  createTeams: {
    label: 'Create teams',
    description: 'Create new teams (department + team leader).',
  },
  createUsers: {
    label: 'Create users',
    description: 'Create new employee accounts.',
  },
  markTaskDone: {
    label: 'Mark tasks finished',
    description: 'Declare a task as done (team leaders and above by default).',
  },
  reviewTasks: {
    label: 'Review tasks',
    description: 'Approve or reject finished tasks, and see all tasks in scope on My Tasks.',
  },
};

function privilegeLabel(key) {
  const meta = PRIVILEGE_META[key];
  return meta ? meta.label : String(key);
}

export default function Privileges() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [sortBy, setSortBy] = useState('role');
  const [openUser, setOpenUser] = useState(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await usersApi.getAllUser();
      const next = Array.isArray(data) ? data : [];
      setUsers(next.map((entry) => ({
        ...entry,
        privileges: effectivePrivileges(entry),
      })));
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
      const rankA =
        { admin: 0, team_leader: 1, supervisor: 2, engineer: 3 }[a.role] ?? 99;
      const rankB =
        { admin: 0, team_leader: 1, supervisor: 2, engineer: 3 }[b.role] ?? 99;
      if (rankA !== rankB) return rankA - rankB;
      return (a.username || '').localeCompare(b.username || '', undefined, {
        sensitivity: 'base',
      });
    });
  }, [users, sortBy]);

  const visibleUsers = sortedUsers.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage,
  );

  const handleSave = async (user) => {
    if (user.role === 'admin') return;
    try {
      await userApiExtensions.updateUserPrivileges(user._id || user.id, {
        ...user.privileges,
      });
      setOpenUser(null);
      await loadUsers();
      setNotice({
        severity: 'success',
        message: `Privileges updated for ${user.username}`,
      });
    } catch (err) {
      setError(
        err?.response?.data?.message || 'Could not save privileges',
      );
    }
  };

  const handlePrivilegeDecision = (key, granted) => {
    setOpenUser((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        privileges: {
          ...prev.privileges,
          [key]: granted,
        },
      };
    });
  };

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
        <Typography variant="h6" component="h2" sx={{ fontWeight: 700 }}>
          Privileges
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
          <Button variant="outlined" onClick={loadUsers}>
            Refresh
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
        </Paper>
      ) : (
        <Paper variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden', my: 2 }}>
          <TableContainer sx={{ overflowX: 'auto' }}>
            <Table size="small" sx={{ minWidth: 720 }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                    Username
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                    Department
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                    Role
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                    Status
                  </TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                    Privileges
                  </TableCell>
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
                        variant="outlined"
                        aria-label={`Manage privileges for ${u.username}`}
                        onClick={() => setOpenUser(u)}
                      >
                        Manage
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

      {openUser && (
        <Dialog open onClose={() => setOpenUser(null)} maxWidth="md" fullWidth>
          <DialogTitle sx={{ fontWeight: 700 }}>
            Manage privileges — {openUser.username}
          </DialogTitle>
          <DialogContent divider sx={{ pt: 0 }}>
            <DialogContentText sx={{ mb: 2 }}>
              Grant or revoke each privilege. Role defaults are shown as the current
              decision. Admin accounts always keep every privilege.
            </DialogContentText>
            <TableContainer sx={{ overflowX: 'auto' }}>
              <Table size="small" sx={{ minWidth: 560 }}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                      Privilege
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                      Description
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                      Decision
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {PRIVILEGE_KEYS.map((key) => {
                    const meta = PRIVILEGE_META[key];
                    const enabled = Boolean(openUser.privileges?.[key]);
                    const isAdminUser = openUser.role === 'admin';

                    return (
                      <TableRow key={key} hover>
                        <TableCell sx={{ fontWeight: 600 }}>
                          {privilegeLabel(key)}
                        </TableCell>
                        <TableCell sx={{ color: 'text.secondary' }}>
                          {meta.description}
                        </TableCell>
                        <TableCell align="center">
                          <RadioGroup
                            row
                            name={`privilege-${key}`}
                            value={enabled ? 'grant' : 'revoke'}
                            onChange={(event) =>
                              handlePrivilegeDecision(
                                key,
                                event.target.value === 'grant',
                              )
                            }
                          >
                            <FormControlLabel
                              value="grant"
                              control={<Radio size="small" />}
                              label="Grant"
                              disabled={isAdminUser}
                            />
                            <FormControlLabel
                              value="revoke"
                              control={<Radio size="small" />}
                              label="Revoke"
                              disabled={isAdminUser}
                            />
                          </RadioGroup>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button variant="outlined" onClick={() => setOpenUser(null)}>
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={() => handleSave(openUser)}
              disabled={openUser.role === 'admin'}
            >
              Save changes
            </Button>
          </DialogActions>
        </Dialog>
      )}
      <Snackbar
        open={Boolean(notice)}
        autoHideDuration={4000}
        onClose={() => setNotice(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={notice?.severity || 'success'}
          variant="filled"
          role="status"
          aria-live="polite"
          onClose={() => setNotice(null)}
          sx={{ width: '100%' }}
        >
          {notice?.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
