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
import { usersApi } from '../../services/api.js';
import { taskApi } from '../../services/api.js';
import { computeTaskStats } from '../../utils/taskStats.js';
import { formatRole, roleColor } from '../../utils/formatRole.js';
import { canViewAllTeams } from '../../utils/privileges.js';
import CreateTeam from './CreateTeam.jsx';
import ManageMembers from './ManageMembers.jsx';


function Teams() {
  const { user: currentUser } = useAuth();
  const { teams, loading: teamsLoading, error: teamsError, refreshTeams } = useTeams();
  const isAdmin = currentUser?.role === 'admin';
  const canManageMembers =
    currentUser?.role === 'admin' || currentUser?.role === 'supervisor';
  const canViewAll = canViewAllTeams(currentUser);

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [sortBy, setSortBy] = useState('name');
  const [createOpen, setCreateOpen] = useState(false);
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [statsError, setStatsError] = useState('');
  const [membersOpen, setMembersOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState(null);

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

  const supervisorCount = users.filter((u) => u.role === 'supervisor').length;
  const teamLeaderCount = users.filter((u) => u.role === 'team_leader').length;
  const engineerCount = users.filter((u) => u.role === 'engineer').length;

  const taskStats = computeTaskStats(tasks);
  const completionRate = taskStats.total
    ? Math.round((taskStats.finished / taskStats.total) * 100)
    : 0;

  const doneTasks = tasks.filter((t) => t.status === 'done' && t.reviewed);
  const onTimeDone = doneTasks.filter((t) => {
    const checkpoints = t.checkpoints || [];
    const doneCheckpoint = [...checkpoints].reverse().find((c) => c.status === 'done');
    if (!doneCheckpoint) return false;
    return new Date(doneCheckpoint.changedAt) <= new Date(t.deadline);
  }).length;
  const onTimeRate = doneTasks.length
    ? Math.round((onTimeDone / doneTasks.length) * 100)
    : 0;

  // flattened team members across all teams (admin view)
  const allTeamMembers = useMemo(() => {
    const seen = new Set();
    const rows = [];
    for (const team of teams) {
      const teamId = team._id || team.id;
      const leaderId = String(team.leader?._id || team.leader?.id || '');
      const leader = team.leader;
      if (leader && !seen.has(`${teamId}-${leaderId}`)) {
        seen.add(`${teamId}-${leaderId}`);
        rows.push({
          teamName: team.name,
          teamId,
          ...leader,
          isLeader: true,
        });
      }
      const members = Array.isArray(team.members) ? team.members : [];
      for (const member of members) {
        if (!member) continue;
        const id = String(member._id || member.id);
        if (id === leaderId) continue;
        if (seen.has(`${teamId}-${id}`)) continue;
        seen.add(`${teamId}-${id}`);
        rows.push({
          teamName: team.name,
          teamId,
          ...member,
          isLeader: false,
        });
      }
    }
    return rows.sort((a, b) =>
      (a.teamName || '').localeCompare(b.teamName || '', undefined, {
        sensitivity: 'base',
      }) || (a.username || '').localeCompare(b.username || '', undefined, {
        sensitivity: 'base',
      }),
    );
  }, [teams]);

  if (teamsLoading) {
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

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: 2,
          mb: 3,
        }}
      >
        <Paper
          variant="outlined"
          sx={{ p: 2, borderRadius: 3, display: 'flex', flexDirection: 'column', gap: 0.5 }}
        >
          <Typography variant="caption" color="text.secondary">
            Total teams
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            {teams.length}
          </Typography>
        </Paper>

        {isAdmin && !usersLoading && !tasksLoading && (
          <>
          <Paper
            variant="outlined"
            sx={{ p: 2, borderRadius: 3, display: 'flex', flexDirection: 'column', gap: 0.5 }}
          >
            <Typography variant="caption" color="text.secondary">
              Supervisors
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {supervisorCount}
            </Typography>
          </Paper>
          <Paper
            variant="outlined"
            sx={{ p: 2, borderRadius: 3, display: 'flex', flexDirection: 'column', gap: 0.5 }}
          >
            <Typography variant="caption" color="text.secondary">
              Team Leaders
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {teamLeaderCount}
            </Typography>
          </Paper>
          <Paper
            variant="outlined"
            sx={{ p: 2, borderRadius: 3, display: 'flex', flexDirection: 'column', gap: 0.5 }}
          >
            <Typography variant="caption" color="text.secondary">
              Engineers
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {engineerCount}
            </Typography>
          </Paper>
          <Paper
            variant="outlined"
            sx={{ p: 2, borderRadius: 3, display: 'flex', flexDirection: 'column', gap: 0.5 }}
          >
            <Typography variant="caption" color="text.secondary">
              Task completion
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {completionRate}%
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {taskStats.finished} of {taskStats.total} done
            </Typography>
          </Paper>
          <Paper
            variant="outlined"
            sx={{ p: 2, borderRadius: 3, display: 'flex', flexDirection: 'column', gap: 0.5 }}
          >
            <Typography variant="caption" color="text.secondary">
              On-time completion
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {onTimeRate}%
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {onTimeDone} of {doneTasks.length} done on time
            </Typography>
          </Paper>
          </>
        )}
      </Box>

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
        <Paper variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden', my: 2 }}>
          <TableContainer sx={{ overflowX: 'auto' }}>
            <Table size="small" sx={{ minWidth: 720 }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                    Team
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                    Department
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                    Team Leader
                  </TableCell>
                  {canManageMembers && (
                    <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                      Members
                    </TableCell>
                  )}
                  <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                    Availability
                  </TableCell>
                  {canManageMembers && (
                    <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                      Actions
                    </TableCell>
                  )}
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
                      <TableCell sx={{ fontWeight: 600 }}>
                        <Link
                          component={ReactRouterLink}
                          to={`/team/${t._id || t.id}`}
                          underline="hover"
                          sx={{ color: 'primary.main', textDecoration: 'none' }}
                        >
                          {t.name}
                        </Link>
                      </TableCell>
                      <TableCell sx={{ minWidth: 0 }}>
                        {t.department || 'Unassigned'}
                      </TableCell>
                      <TableCell sx={{ minWidth: 0 }}>{leaderName}</TableCell>
                      {canManageMembers && (
                        <TableCell align="center">
                          <Chip size="small" label={memberCount} color="default" sx={{ fontSize: 11 }} />
                        </TableCell>
                      )}
                      <TableCell>
                        <Chip
                          size="small"
                          label={isAvailable ? 'Available' : 'Unavailable'}
                          color={isAvailable ? 'success' : 'default'}
                        />
                      </TableCell>
                      {canManageMembers && (
                        <TableCell align="center">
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
                        </TableCell>
                      )}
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

      {isAdmin && allTeamMembers.length > 0 && (
        <Paper variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden', my: 3 }}>
          <TableContainer sx={{ overflowX: 'auto' }}>
            <Table size="small" sx={{ minWidth: 720 }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                    Team
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                    Username
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                    Role
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                    Department
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                    Status
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {allTeamMembers.map((m) => (
                  <TableRow key={`${m.teamId}-${m._id || m.id}`} hover>
                    <TableCell sx={{ minWidth: 0 }}>{m.teamName}</TableCell>
                    <TableCell sx={{ minWidth: 0, fontWeight: 600 }}>
                      {m.username}
                      {m.isLeader && (
                        <Chip
                          size="small"
                          label="Leader"
                          color="default"
                          sx={{ ml: 0.5, fontSize: 10, fontWeight: 700 }}
                        />
                      )}
                    </TableCell>
                    <TableCell sx={{ minWidth: 0 }}>
                      <Chip
                        size="small"
                        label={formatRole(m.role)}
                        color={roleColor(m.role)}
                        sx={{ textTransform: 'capitalize', fontSize: 11.5 }}
                      />
                    </TableCell>
                    <TableCell sx={{ minWidth: 0 }}>{m.department || 'Unassigned'}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={(m.status || 'employed').charAt(0).toUpperCase() + (m.status || 'employed').slice(1)}
                        color={(m.status || 'employed') === 'resigned' ? 'default' : 'success'}
                        sx={{ textTransform: 'none', fontSize: 11.5 }}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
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
