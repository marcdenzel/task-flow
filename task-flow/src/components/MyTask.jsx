import { useState } from 'react';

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
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';

import { useTasks } from '../hooks/useTasks.js';
import {
  formatDuration,
  formatTaskDate,
  getCurrentStatusDuration,
  TASK_STATUS_COLORS,
  TASK_STATUS_LABELS,
} from '../utils/taskTime.js';
import CreateTask from './taskComponent/CreateTask.jsx';
import TaskDetailsDialog from './taskComponent/TaskDetailsDialog.jsx';

function MyTask() {
  const { tasks, loading, error, refresh } = useTasks({ mine: true });

  const [createOpen, setCreateOpen] = useState(false);
  const [detailsTask, setDetailsTask] = useState(null);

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

      {loading && tasks.length === 0 && (
        <Box sx={{ display: 'grid', placeItems: 'center', minHeight: 240 }}>
          <CircularProgress />
        </Box>
      )}

      {(!loading && tasks.length === 0) && (
        <Paper variant="outlined" sx={{ p: 4, textAlign: 'center', borderRadius: 3, my: 2 }}>
          <Typography variant="h6">No tasks yet</Typography>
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

      {!loading && tasks.length > 0 && (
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
                </TableRow>
              </TableHead>
              <TableBody>
                {tasks.map((task) => {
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
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      <TaskDetailsDialog
        open={Boolean(detailsTask)}
        task={detailsTask}
        onClose={() => setDetailsTask(null)}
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
