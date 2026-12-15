import { useMemo, useState } from 'react';

import AddIcon from '@mui/icons-material/Add';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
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
  TASK_REVIEW_LABEL,
  TASK_REVIEW_COLOR,
} from '../utils/taskTime.js';
import { canMarkTaskFinished, canReviewTasks } from '../utils/privileges.js';
import { computeTaskStats, isToReview } from '../utils/taskStats.js';
import CreateTask from './taskComponent/CreateTask.jsx';
import TaskDetailsDialog from './taskComponent/TaskDetailsDialog.jsx';
import { useTaskSearch } from '../context/TaskSearchContext.jsx';
import { filterTasksByQuery } from '../utils/taskSearch.js';

function MyTask() {
  const { user } = useAuth();
  const canFinish = canMarkTaskFinished(user);
  const canReview = canReviewTasks(user);
  const { tasks, loading, error, refresh } = useTasks({ mine: !canReview });
  const { query: taskQuery, setQuery } = useTaskSearch();

  const filteredTasks = useMemo(
    () => filterTasksByQuery(tasks, taskQuery),
    [tasks, taskQuery],
  );

  const stats = useMemo(() => computeTaskStats(filteredTasks), [filteredTasks]);

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const maxPage = Math.max(0, Math.ceil(filteredTasks.length / rowsPerPage) - 1);
  const currentPage = Math.min(page, maxPage);
  const visibleTasks = filteredTasks.slice(
    currentPage * rowsPerPage,
    currentPage * rowsPerPage + rowsPerPage,
  );

  const [createOpen, setCreateOpen] = useState(false);
  const [detailsTask, setDetailsTask] = useState(null);
  const [finishingId, setFinishingId] = useState(null);
  const [reviewingId, setReviewingId] = useState(null);
  const [actionError, setActionError] = useState('');
  const [blockNotice, setBlockNotice] = useState(null);

  const handleMarkDone = async (task) => {
    const id = task._id || task.id;
    setActionError('');

    if (task.status === 'to-do') {
      setBlockNotice({
        title: 'Move to In Progress first',
        message: 'A task must be moved to In Progress before it can be marked as Done.',
      });
      return;
    }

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

  const handleReview = async (task, decision) => {
    const id = task._id || task.id;
    setActionError('');
    setReviewingId(id);
    try {
      await taskApi.reviewTask(id, decision);
      await refresh();
    } catch (err) {
      setActionError(
        err?.response?.data?.message || `Could not ${decision} the task`,
      );
    } finally {
      setReviewingId(null);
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

        <Stack direction="row" spacing={1.5} sx={{ flexWrap: 'wrap', mb: 1 }}>
          <Box sx={{ minWidth: 70 }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.25, fontSize: 11 }}>
              Total
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>
              {stats.total}
            </Typography>
          </Box>
          <Box sx={{ minWidth: 70 }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.25, fontSize: 11 }}>
              Finished
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 700, color: 'success.main' }}>
              {stats.finished}
            </Typography>
          </Box>
          {canReview && (
            <Box sx={{ minWidth: 80 }}>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.25, fontSize: 11 }}>
                To review
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, color: 'info.main' }}>
                {stats.toReview}
              </Typography>
            </Box>
          )}
          <Box sx={{ minWidth: 75 }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.25, fontSize: 11 }}>
              Remaining
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 700, color: 'warning.main' }}>
              {stats.remaining}
            </Typography>
          </Box>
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
          <TableContainer sx={{ overflowX: 'auto' }}>
            <Table size="small" sx={{ minWidth: canReview ? 1040 : 900 }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>Task</TableCell>
                  {canReview && (
                    <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>Owner</TableCell>
                  )}
                  <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>Started</TableCell>
                  <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>Deadline</TableCell>
                  <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>Time in status</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>Details</TableCell>
                  {canFinish || canReview ? (
                    <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>Action</TableCell>
                  ) : null}
                </TableRow>
              </TableHead>
              <TableBody>
                {visibleTasks.map((task) => {
                  const statusColor = TASK_STATUS_COLORS[task.status] || 'default';
                  const isReviewedDone = task.status === 'done' && task.reviewed;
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
                      {canReview && (
                        <TableCell sx={{ minWidth: 0 }}>
                          {task.owner?.username || '—'}
                          {task.owner?.department && (
                            <Box component="span" sx={{ display: 'block', mt: 0.1, fontSize: 10.5, color: 'text.secondary' }}>
                              {task.owner.department}
                            </Box>
                          )}
                        </TableCell>
                      )}
                      <TableCell sx={{ minWidth: 0 }}>
                        {isToReview(task) ? (
                          <Chip
                            size="small"
                            label={TASK_REVIEW_LABEL}
                            color={TASK_REVIEW_COLOR}
                          />
                        ) : (
                          <Chip
                            size="small"
                            label={TASK_STATUS_LABELS[task.status] || task.status}
                            color={statusColor}
                          />
                        )}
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
                      {canFinish || canReview ? (
                        <TableCell align="center">
                          <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                            {task.status === 'done' && canReview && !task.reviewed && (
                              <>
                                <Button
                                  size="small"
                                  variant="contained"
                                  color="success"
                                  onClick={() => handleReview(task, 'approve')}
                                  disabled={reviewingId === task._id || task.id}
                                  sx={{ px: 0.75 }}
                                >
                                  {reviewingId === task._id || task.id ? '…' : 'Approve'}
                                </Button>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  color="error"
                                  onClick={() => handleReview(task, 'reject')}
                                  disabled={reviewingId === task._id || task.id}
                                  sx={{ px: 0.75 }}
                                >
                                  {reviewingId === task._id || task.id ? '…' : 'Reject'}
                                </Button>
                              </>
                            )}
                            {isReviewedDone && (
                              <Chip size="small" label="Reviewed" color="success" />
                            )}
                            {task.status !== 'done' && canFinish && (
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
                            {task.status !== 'done' && !canFinish && <span>—</span>}
                          </Box>
                        </TableCell>
                      ) : null}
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
        onClose={() => setCreateOpen(false)}
        onCreated={refresh}
      />

      {blockNotice && (
        <Dialog open onClose={() => setBlockNotice(null)} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ fontWeight: 700 }}>{blockNotice.title}</DialogTitle>
          <DialogContent sx={{ pt: 0 }}>
            <DialogContentText>{blockNotice.message}</DialogContentText>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button variant="outlined" onClick={() => setBlockNotice(null)}>
              Close
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
}

export default MyTask;
