import {
  useCallback, useEffect, useMemo, useState,
} from 'react';

import AddIcon from '@mui/icons-material/Add';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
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
import Link from '@mui/material/Link';
import { Link as ReactRouterLink } from 'react-router';

import { useAuth } from '../../auth/AuthContext.jsx';
import { useTeams } from '../../context/TeamsContext.jsx';
import { useColumns } from '../../context/ColumnsContext.jsx';
import { usersApi } from '../../services/api.js';
import { taskApi } from '../../services/api.js';
import { computeTaskStats, isDone } from '../../utils/taskStats.js';
import { canViewAllTeams } from '../../utils/privileges.js';
import CreateTeam from './CreateTeam.jsx';
import ManageMembers from './ManageMembers.jsx';
import StatStrip from '../StatStrip.jsx';


function Teams() {
  const { user: currentUser } = useAuth();
  const { doneKey } = useColumns();
  const { teams, loading: teamsLoading, error: teamsError, refreshTeams } = useTeams();
  const isAdmin = currentUser?.role === 'admin';
  const canManageMembers =
    currentUser?.role === 'admin' || currentUser?.role === 'supervisor';
  const canViewAll = canViewAllTeams(currentUser);

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [sortBy, setSortBy] = useState('department');
  const [createOpen, setCreateOpen] = useState(false);
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [statsError, setStatsError] = useState('');
  const [membersOpen, setMembersOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState(null);

  // Departments are the primary grouping key; every team belongs to one.
  const departmentCount = useMemo(() => {
    const set = new Set();
    teams.forEach((t) => {
      const dept = String(t.department || 'Unassigned').trim();
      if (dept) set.add(dept);
    });
    return set.size;
  }, [teams]);

  const loadStats = useCallback(async () => {
    if (!isAdmin) return;
    setUsersLoading(true);
    setTasksLoading(true);
    setStatsError('');
    try {
      const [uRes, tRes] = await Promise.all([
        usersApi.getAllUser(),
        taskApi.getAllTasks(),
      ]);
      setUsers(Array.isArray(uRes.data) ? uRes.data : []);
      setTasks(Array.isArray(tRes.data) ? tRes.data : []);
    } catch (err) {
      setStatsError(err?.response?.data?.message || 'Could not load team stats');
    } finally {
      setUsersLoading(false);
      setTasksLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) return;

    const bootstrap = async () => {
      await loadStats();
    };

    void bootstrap();
  }, [isAdmin, loadStats]);

  const handleRefresh = () => {
    setPage(0);
    refreshTeams();
    if (isAdmin) void loadStats();
  };

  const handleCreated = () => {
    setCreateOpen(false);
    setPage(0);
    refreshTeams();
    if (isAdmin) void loadStats();
  };

  const sortedTeams = useMemo(() => {
    const list = [...teams];

    return list.sort((a, b) => {
      const deptA = String(a.department || 'Unassigned');
      const deptB = String(b.department || 'Unassigned');
      const nameA = String(a.name || '');
      const nameB = String(b.name || '');
      const leaderA = String(a.leader?.username || '');
      const leaderB = String(b.leader?.username || '');
      const membersA =
        (Array.isArray(a.members) ? a.members : []).length + (a.leader ? 1 : 0);
      const membersB =
        (Array.isArray(b.members) ? b.members : []).length + (b.leader ? 1 : 0);
      const availA = a.isAvailable !== false;
      const availB = b.isAvailable !== false;

      switch (sortBy) {
        case 'team':
          return (
            nameA.localeCompare(nameB, undefined, { sensitivity: 'base' }) ||
            deptA.localeCompare(deptB, undefined, { sensitivity: 'base' })
          );
        case 'leader':
          return (
            leaderA.localeCompare(leaderB, undefined, { sensitivity: 'base' }) ||
            nameA.localeCompare(nameB, undefined, { sensitivity: 'base' })
          );
        case 'members':
          return (
            membersB - membersA ||
            nameA.localeCompare(nameB, undefined, { sensitivity: 'base' })
          );
        case 'availability':
          return (
            (availB ? 1 : 0) - (availA ? 1 : 0) ||
            deptA.localeCompare(deptB, undefined, { sensitivity: 'base' }) ||
            nameA.localeCompare(nameB, undefined, { sensitivity: 'base' })
          );
        case 'department':
        default:
          return (
            deptA.localeCompare(deptB, undefined, { sensitivity: 'base' }) ||
            nameA.localeCompare(nameB, undefined, { sensitivity: 'base' })
          );
      }
    });
  }, [teams, sortBy]);

  const maxPage = Math.max(0, Math.ceil(sortedTeams.length / rowsPerPage) - 1);
  const currentPage = Math.min(page, maxPage);

  const visibleTeams = sortedTeams.slice(
    currentPage * rowsPerPage,
    currentPage * rowsPerPage + rowsPerPage,
  );

  const supervisorCount = users.filter((u) => u.role === 'supervisor').length;
  const teamLeaderCount = users.filter((u) => u.role === 'team_leader').length;
  const engineerCount = users.filter((u) => u.role === 'engineer').length;

  const taskStats = computeTaskStats(tasks, doneKey);
  const completionRate = taskStats.total
    ? Math.round((taskStats.finished / taskStats.total) * 100)
    : 0;

  const doneTasks = tasks.filter((t) => isDone(t.status, doneKey) && t.reviewed);
  const onTimeDone = doneTasks.filter((t) => {
    const checkpoints = t.checkpoints || [];
    const doneCheckpoint = [...checkpoints]
      .reverse()
      .find((c) => isDone(c.status, doneKey));
    if (!doneCheckpoint) return false;
    return new Date(doneCheckpoint.changedAt) <= new Date(t.deadline);
  }).length;
  const onTimeRate = doneTasks.length
    ? Math.round((onTimeDone / doneTasks.length) * 100)
    : 0;

  if (teamsLoading) {
    return (
      <Box sx={{ display: 'grid', placeItems: 'center', minHeight: 240 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%' }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{
          alignItems: { xs: 'stretch', sm: 'center' },
          justifyContent: 'space-between',
          mb: 2,
          gap: 1.5,
        }}
      >
        <TextField
          select
          size="small"
          label="Sort by"
          value={sortBy}
          onChange={(event) => {
            setSortBy(event.target.value);
            setPage(0);
          }}
          sx={{ minWidth: 180 }}
        >
          <MenuItem value="department">Department (A–Z)</MenuItem>
          <MenuItem value="team">Team name (A–Z)</MenuItem>
          <MenuItem value="leader">Team leader (A–Z)</MenuItem>
          <MenuItem value="members">Most members</MenuItem>
          <MenuItem value="availability">Availability</MenuItem>
        </TextField>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: { xs: 'flex-start', sm: 'flex-end' } }}>
          <Button variant="outlined" onClick={handleRefresh}>
            Refresh
          </Button>
          {isAdmin && (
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

      {teamsError && <Alert severity="error" sx={{ mb: 2 }}>{teamsError}</Alert>}

      {isAdmin && statsError && (
        <Alert severity="error" sx={{ mb: 2 }}>{statsError}</Alert>
      )}

      <StatStrip
        sx={{ mb: 3 }}
        items={[
          { label: 'Total teams', value: teams.length },
          { label: 'Departments', value: departmentCount },
          ...(isAdmin && !usersLoading && !tasksLoading
            ? [
                { label: 'Supervisors', value: supervisorCount },
                { label: 'Team Leaders', value: teamLeaderCount },
                { label: 'Engineers', value: engineerCount },
                {
                  label: 'Task completion',
                  value: `${completionRate}%`,
                  hint: `${taskStats.finished} of ${taskStats.total} done`,
                },
                {
                  label: 'On-time completion',
                  value: `${onTimeRate}%`,
                  hint: `${onTimeDone} of ${doneTasks.length} done on time`,
                },
              ]
            : []),
        ]}
      />

      {teams.length === 0 ? (
        <Paper
          variant="outlined"
          sx={{
            p: 4,
            textAlign: 'center',
            my: 2,
          }}
        >
          <Typography variant="h6">No teams found</Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            {canViewAll
              ? 'No teams exist yet.'
              : 'You are not assigned to a team yet.'}
          </Typography>
          {isAdmin && (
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
        <Paper variant="outlined" sx={{ overflow: 'hidden', my: 2 }}>
          <TableContainer sx={{ overflowX: 'auto' }}>
            <Table size="small" sx={{ minWidth: 720 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Department</TableCell>
                  <TableCell>Teams</TableCell>
                  <TableCell>Team Leader</TableCell>
                  <TableCell align="center">Members</TableCell>
                  <TableCell>Availability</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {visibleTeams.map((t) => {
                  const isAvailable = t.isAvailable !== false;
                  const leaderName = t.leader?.username || '—';
                  const leaderId = String(t.leader?._id || t.leader?.id || '');
                  const members = Array.isArray(t.members) ? t.members : [];
                  const dedupedMembers = members.filter(
                    (m) => m && String(m._id || m.id) !== leaderId,
                  );
                  const memberCount = dedupedMembers.length + (leaderId ? 1 : 0);
                  return (
                    <TableRow key={t._id || t.id} hover>
                      <TableCell sx={{ minWidth: 0, whiteSpace: 'nowrap' }}>
                        {t.department || 'Unassigned'}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, minWidth: 0 }}>
                        <Link
                          component={ReactRouterLink}
                          to={`/team/${t._id || t.id}`}
                          underline="hover"
                          sx={{ color: 'primary.main', textDecoration: 'none' }}
                        >
                          {t.name}
                        </Link>
                      </TableCell>
                      <TableCell sx={{ minWidth: 0, whiteSpace: 'nowrap' }}>{leaderName}</TableCell>
                      <TableCell align="center" sx={{ minWidth: 0 }}>
                        <Chip size="small" label={memberCount} color="default" sx={{ fontSize: 11 }} />
                      </TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        <Chip
                          size="small"
                          label={isAvailable ? 'Available' : 'Unavailable'}
                          color={isAvailable ? 'success' : 'default'}
                          sx={{ fontSize: 11, display: 'inline-flex', verticalAlign: 'middle' }}
                        />
                      </TableCell>
                      <TableCell align="center" sx={{ minWidth: 0, whiteSpace: 'nowrap' }}>
                        {canManageMembers ? (
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => {
                              setSelectedTeam(t);
                              setMembersOpen(true);
                            }}
                          >
                            Manage members
                          </Button>
                        ) : (
                          <Typography variant="body2" color="text.secondary" sx={{ fontSize: 11 }}>
                            —
                          </Typography>
                        )}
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
            page={currentPage}
            rowsPerPage={rowsPerPage}
            rowsPerPageOptions={[5, 10, 25]}
            onPageChange={(_, next) => setPage(Math.min(next, maxPage))}
            onRowsPerPageChange={(event) => {
              setRowsPerPage(parseInt(event.target.value, 10));
              setPage(0);
            }}
          />
        </Paper>
      )}

      {isAdmin && (
        <CreateTeam
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          onCreated={handleCreated}
        />
      )}

      {canManageMembers && selectedTeam && (
        <ManageMembers
          open={membersOpen}
          team={selectedTeam}
          onClose={() => {
            setMembersOpen(false);
            setSelectedTeam(null);
          }}
          onSaved={() => {
            setMembersOpen(false);
            setSelectedTeam(null);
            void refreshTeams();
            if (isAdmin) void loadStats();
          }}
        />
      )}
    </Box>
  );
}

export default Teams;
