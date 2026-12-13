import { useMemo, useState } from 'react';

import AddIcon from '@mui/icons-material/Add';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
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
import Typography from '@mui/material/Typography';

import { useAuth } from '../auth/AuthContext.jsx';
import { useTasks } from '../hooks/useTasks.js';
import { taskApi } from '../services/api.js';
import {
  formatDuration,
  formatTaskDate,
  getCurrentStatusDuration,
  TASK_STATUS_COLORS,
  TASK_STATUS_LABELS,
} from '../utils/taskTime.js';
import { canMarkTaskFinished } from '../utils/privileges.js';
import CreateTask from './taskComponent/CreateTask.jsx';
import TaskDetailsDialog from './taskComponent/TaskDetailsDialog.jsx';
import { useTaskSearch } from '../context/TaskSearchContext.jsx';
import { filterTasksByQuery } from '../utils/taskSearch.js';

function MyTask() {
  const { user } = useAuth();
  const { tasks, loading, error, refresh } = useTasks({ mine: true });
  const { query: taskQuery, setQuery } = useTaskSearch();

  const filteredTasks = useMemo(
    () => filterTasksByQuery(tasks, taskQuery),
    [tasks, taskQuery],
  );

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const maxPage = Math.max(0, Math.ceil(filteredTasks.length / rowsPerPage) - 1);
  const currentPage = Math.min(page, maxPage);
  const visibleTasks = filteredTasks.slice(
    currentPage * rowsPerPage,
    currentPage * rowsPerPage + rowsPerPage,
  );

  const canFinish = canMarkTaskFinished(user);
  const [createOpen, setCreateOpen] = useState(false);
  const [detailsTask, setDetailsTask] = useState(null);
  const [finishingId, setFinishingId] = useState(null);
  const [actionError, setActionError] = useState('');

  const handleMarkDone = async (task) => {
    const id = task._id || task.id;
    setActionError('');
    setFinishingId(id);
    try {
      await taskApi.updateTask(id, { status: 'done' });
      await refresh();
    } catch (err) {
      setActionError(
        err?.response?.data?.message || 'Could not mark the task as finished',
      );
    } finally {
      setFinishingId(null);
    }
  };

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 2,
          gap: 1.5,
          flexWrap: 'wrap',
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          My Tasks
        </Typography>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <Button variant="outlined" onClick={refresh}>
            Refresh
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setCreateOpen(true)}
          >
            New Task
          </Button>
        </Stack>
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {actionError && <Alert severity="error" sx={{ mb: 2 }}>{actionError}</Alert>}

      {loading && tasks.length === 0 && (
        <Box sx={{ display: 'grid', placeItems: 'center', minHeight: 240 }}>
          <CircularProgress />
        </Box>
      )}

      {(!loading && tasks.length === 0) && (
        <Paper variant="outlined" sx={{ p: 4, textAlign: 'center', borderRadius: 3, my: 2 }}>
          <Typography variant="h6">No task left.</Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Create your first task to get started.
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            sx={{ mt: 2 }}
            onClick={() => setCreateOpen(true)}
          >
            New Task
          </Button>
        </Paper>
      )}

      {!loading && tasks.length > 0 && filteredTasks.length === 0 && (
        <Paper
          variant="outlined"
          sx={{ p: 4, textAlign: 'center', borderRadius: 3, my: 2 }}
        >
          <Typography variant="h6">No tasks match your search.</Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Try a different title or description.
          </Typography>
          <Button variant="outlined" sx={{ mt: 2 }} onClick={() => setQuery('')}>
            Clear search
          </Button>
        </Paper>
      )}

      {!loading && filteredTasks.length > 0 && (
        <Paper variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden', my: 2 }}>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Task</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Started</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Deadline</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Time in status</TableCell>
                  <TableCell sx={{ fontWeight: 700, align: 'center' }}>Details</TableCell>
                  {canFinish && (
                    <TableCell sx={{ fontWeight: 700, align: 'center' }}>Action</TableCell>
                  )}
                </TableRow>
              </TableHead>
              <TableBody>
                {visibleTasks.map((task) => {
                  const statusColor = TASK_STATUS_COLORS[task.status] || 'default';
                  return (
                    <TableRow key={task._id || task.id} hover>
                      <TableCell sx={{ fontWeight: 600, minWidth: 0 }}>
                        {task.taskTitle}
                        {task.taskDescription && (
                          <Box component="span" sx={{ display: 'block', mt: 0.25, fontSize: 12, color: 'text.secondary' }}>
                            {task.taskDescription}
                          </Box>
                        )}
                        {task.category?.name && (
                          <Chip
                            size="small"
                            label={task.category.name}
                            variant="outlined"
                            sx={{ mt: 0.5, fontSize: 11, display: 'block' }}
                          />
                        )}
                      </TableCell>
                      <TableCell sx={{ minWidth: 0 }}>
                        <Chip
                          size="small"
                          label={TASK_STATUS_LABELS[task.status] || task.status}
                          color={statusColor}
                        />
                      </TableCell>
                      <TableCell sx={{ minWidth: 0 }}>
                        {formatTaskDate(task.startDate)}
                      </TableCell>
                      <TableCell sx={{ minWidth: 0 }}>
                        {formatTaskDate(task.deadline)}
                      </TableCell>
                      <TableCell sx={{ minWidth: 0 }}>
                        {formatDuration(getCurrentStatusDuration(task))}
                      </TableCell>
                      <TableCell align="center">
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => setDetailsTask(task)}
                          sx={{ px: 0.75 }}
                        >
                          View
                        </Button>
                      </TableCell>
                      {canFinish && (
                        <TableCell align="center">
                          {task.status === 'done' ? (
                            <Chip size="small" label="Done" color="success" />
                          ) : (
                            <Button
                              size="small"
                              variant="contained"
                              onClick={() => handleMarkDone(task)}
                              disabled={finishingId === task._id || task.id}
                              sx={{ px: 0.75 }}
                            >
                              {finishingId === task._id || task.id ? '…' : 'Mark done'}
                            </Button>
                          )}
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
            count={filteredTasks.length}
            page={currentPage}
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

      <TaskDetailsDialog
        open={Boolean(detailsTask)}
        task={detailsTask}
        onClose={() => setDetailsTask(null)}
        onUpdated={(updatedTask) => {
          if (updatedTask) setDetailsTask(updatedTask);
          void refresh();
        }}
      />

      <CreateTask
        open={createOpen}
        initialStatus="to-do"
        onClose={() => setCreateOpen(false)}
        onCreated={refresh}
      />
    </Box>
  );
}

export default MyTask;
