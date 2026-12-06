import { useMemo, useState } from 'react';

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useDndContext,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core';

import AddIcon from '@mui/icons-material/Add';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { useTasks } from '../hooks/useTasks.js';
import { taskApi } from '../services/api.js';
import {
  TASK_STATUSES,
  TASK_STATUS_COLORS,
  TASK_STATUS_LABELS,
} from '../utils/taskTime.js';
import CreateTask from './taskComponent/CreateTask.jsx';
import TaskCard from './taskComponent/TaskCard.jsx';
import TaskDetailsDialog from './taskComponent/TaskDetailsDialog.jsx';

function BoardColumn({ status, tasks, onAddTask, onOpenDetails }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <Paper
      ref={setNodeRef}
      variant="outlined"
      sx={{
        p: 1.5,
        borderRadius: 3,
        minHeight: 360,
        bgcolor: isOver ? 'action.hover' : 'background.paper',
        borderColor: isOver ? 'primary.main' : 'divider',
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        transition: 'all 0.2s ease',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 1,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              bgcolor: `${TASK_STATUS_COLORS[status] || 'default'}.main`,
              flexShrink: 0,
            }}
          />
          <Typography variant="subtitle2" fontWeight={700}>
            {TASK_STATUS_LABELS[status] || status}
          </Typography>
        </Box>
        <Chip size="small" label={tasks.length} color="default" sx={{ fontSize: 11 }} />
      </Box>

      <Box sx={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
        {tasks.length === 0 ? (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ textAlign: 'center', my: 1 }}
          >
            No tasks
          </Typography>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task._id || task.id}
              task={task}
              onOpenDetails={onOpenDetails}
            />
          ))
        )}
      </Box>

      <Box sx={{ mt: 1 }}>
        <Button
          fullWidth
          variant="outlined"
          startIcon={<AddIcon />}
          onClick={() => onAddTask(status)}
          sx={{
            justifyContent: 'center',
            borderStyle: 'dashed',
            borderColor: 'divider',
            color: 'text.secondary',
            '&:hover': {
              borderStyle: 'dashed',
              borderColor: 'primary.main',
              color: 'primary.main',
              bgcolor: 'action.hover',
            },
          }}
        >
          Add task
        </Button>
      </Box>
    </Paper>
  );
}

export default function Board() {
  const { tasks, setTasks, loading, error, refresh } = useTasks();

  const [createState, setCreateState] = useState({ open: false, status: 'to-do' });
  const [detailsTask, setDetailsTask] = useState(null);
  const [moveError, setMoveError] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );
  const { active } = useDndContext();

  const openCreate = (status = 'to-do') =>
    setCreateState({ open: true, status });

  const closeCreate = () =>
    setCreateState((prev) => ({ ...prev, open: false }));

  const columns = useMemo(() => {
    const grouped = {
      'to-do': [],
      'in-progress': [],
      done: [],
    };

    tasks.forEach((task) => {
      const status = grouped[task.status] ? task.status : 'to-do';
      grouped[status].push(task);
    });

    return grouped;
  }, [tasks]);

  const handleDragEnd = async ({ active, over }) => {
    if (!over) return;

    const task = active.data.current?.task;
    const nextStatus = over.id;

    if (!task || !TASK_STATUSES.includes(nextStatus)) return;
    if (task.status === nextStatus) return;

    setMoveError('');

    const previousTasks = tasks;
    const taskId = task._id || task.id;

    setTasks((current) =>
      current.map((item) =>
        (item._id || item.id) === taskId
          ? { ...item, status: nextStatus }
          : item,
      ),
    );

    try {
      const { data } = await taskApi.updateTask(taskId, {
        status: nextStatus,
      });

      const updatedTask = data?.taskToUpdate;

      if (updatedTask) {
        setTasks((current) =>
          current.map((item) =>
            (item._id || item.id) === taskId ? updatedTask : item,
          ),
        );
      }
    } catch (err) {
      setTasks(previousTasks);
      setMoveError(
        err?.response?.data?.message || 'Could not move the task',
      );
    }
  };

  return (
    <Box>
      {loading && tasks.length === 0 && (
        <Box sx={{ display: 'grid', placeItems: 'center', minHeight: 240 }}>
          <CircularProgress />
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {moveError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {moveError}
        </Alert>
      )}

      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2, flexWrap: 'wrap' }}>
        <Button variant="outlined" onClick={refresh}>
          Refresh
        </Button>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => openCreate('to-do')}
        >
          New Task
        </Button>
      </Stack>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setMoveError('')}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' },
            gap: 2,
            alignItems: 'start',
          }}
        >
          {TASK_STATUSES.map((status) => (
            <BoardColumn
              key={status}
              status={status}
              tasks={columns[status]}
              onAddTask={openCreate}
              onOpenDetails={setDetailsTask}
            />
          ))}
        </Box>

        {active && (
          <DragOverlay>
            <Box
              sx={{
                width: 300,
                maxWidth: '90vw',
                p: 0,
                transform: CSS.Translate.toString(active.transform),
              }}
            >
              <TaskCard
                task={active.data.current?.task}
                onOpenDetails={() => {}}
              />
            </Box>
          </DragOverlay>
        )}
      </DndContext>

      <TaskDetailsDialog
        open={Boolean(detailsTask)}
        task={detailsTask}
        onClose={() => setDetailsTask(null)}
      />

      <CreateTask
        open={createState.open}
        initialStatus={createState.status}
        onClose={closeCreate}
        onCreated={refresh}
      />
    </Box>
  );
}
