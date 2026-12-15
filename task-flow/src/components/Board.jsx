import { useCallback, useEffect, useMemo, useState } from 'react';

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
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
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
import Typography from '@mui/material/Typography';

import { useTasks } from '../hooks/useTasks.js';
import { taskApi } from '../services/api.js';
import {
  TASK_STATUSES,
  TASK_STATUS_COLORS,
  TASK_STATUS_LABELS,
} from '../utils/taskTime.js';
import { computeTaskStats } from '../utils/taskStats.js';
import { canViewAllBoards, canMarkTaskFinished } from '../utils/privileges.js';
import CreateTask from './taskComponent/CreateTask.jsx';
import TaskCard, { TaskCardContent } from './taskComponent/TaskCard.jsx';
import TaskDetailsDialog from './taskComponent/TaskDetailsDialog.jsx';
import { useAuth } from '../auth/AuthContext.jsx';
import { useTaskSearch } from '../context/TaskSearchContext.jsx';
import { filterTasksByQuery } from '../utils/taskSearch.js';
import { categoryApi } from '../services/api.js';
import ManageCategories from './taskComponent/ManageCategories.jsx';

function BoardColumn({ status, tasks, onAddTask, onOpenDetails, emptyLabel }) {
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

      <Box sx={{ flex: 1, minHeight: 0, overflow: 'visible' }}>
        {tasks.length === 0 ? (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ textAlign: 'center', my: 1 }}
          >
            {emptyLabel || 'No tasks'}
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
        {onAddTask ? (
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
        ) : null}
      </Box>
    </Paper>
  );
}

export default function Board() {
  const { tasks, setTasks, loading, error, refresh } = useTasks();
  const { user } = useAuth();
  const { query: taskQuery } = useTaskSearch();

  const [createOpen, setCreateOpen] = useState(false);
  const [detailsTask, setDetailsTask] = useState(null);
  const [moveError, setMoveError] = useState('');
  const [moveNotice, setMoveNotice] = useState(null);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [categories, setCategories] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const openCreate = () =>
    setCreateOpen(true);

  const closeCreate = () =>
    setCreateOpen(false);

  // Distinct departments from task owners (admin view filter).
  const departments = useMemo(() => {
    const set = new Set();
    tasks.forEach((t) => {
      const dept = t.owner?.department || t.department;
      if (dept) set.add(dept);
    });
    return [...set].sort();
  }, [tasks]);

  const canManageAll = canViewAllBoards(user);
  const canManageCategories =
    user?.role === 'admin' || user?.role === 'supervisor';

  const loadCategories = useCallback(async () => {
    try {
      const { data } = await categoryApi.getAll();
      setCategories(Array.isArray(data) ? data : []);
    } catch {
      setCategories([]);
    }
  }, []);

  useEffect(() => {
    const bootstrap = async () => {
      await loadCategories();
    };
    void bootstrap();
  }, [loadCategories]);

  const activeCategoryId =
    selectedCategoryId &&
    categories.some(
      (c) => String(c._id || c.id) === String(selectedCategoryId),
    )
      ? selectedCategoryId
      : null;

  const filteredTasks = useMemo(() => {
    const byDepartment = selectedDepartment
      ? tasks.filter(
          (t) =>
            (t.owner?.department || t.department) === selectedDepartment,
        )
      : tasks;

    const withCategory = activeCategoryId
      ? byDepartment.filter(
          (t) =>
            String(t.category?._id || t.category || '') ===
            String(activeCategoryId),
        )
      : byDepartment;

    return filterTasksByQuery(withCategory, taskQuery);
  }, [selectedDepartment, taskQuery, tasks, activeCategoryId]);

  const isSearching = Boolean(taskQuery.trim());

  const stats = useMemo(() => computeTaskStats(filteredTasks), [filteredTasks]);

  const columns = useMemo(() => {
    const grouped = {
      'to-do': [],
      'in-progress': [],
      done: [],
    };
    filteredTasks.forEach((task) => {
      const status = grouped[task.status] ? task.status : 'to-do';
      grouped[status].push(task);
    });
    return grouped;
  }, [filteredTasks]);

  const handleDragEnd = async ({ active, over }) => {
    if (!over) return;

    const task = active.data.current?.task;
    const nextStatus = over.id;

    if (!task || !TASK_STATUSES.includes(nextStatus)) return;
    if (task.status === nextStatus) return;

    // Pre-check so we don't optimistically move a card the user can't finish.
    if (nextStatus === 'done' && task.status === 'to-do') {
      setMoveNotice({
        title: 'Move to In Progress first',
        message: 'A task must be moved to In Progress before it can be marked as Done.',
      });
      return;
    }

    if (nextStatus === 'done' && !canMarkTaskFinished(user)) {
      setMoveNotice({
        title: 'Not allowed',
        message: 'Only team leaders, supervisors, or admins can mark a task as finished.',
      });
      return;
    }

    setMoveNotice(null);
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

  const handleExit = () => {
    setSelectedDepartment(null);
    setMoveError('');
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

      {/* Header: exit + department filter */}
      <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
        {selectedDepartment && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
              Department:
            </Typography>
            <Chip
              label={selectedDepartment}
              color="primary"
              variant="outlined"
              onDelete={handleExit}
              onClick={(e) => {
                e.stopPropagation();
              }}
              sx={{ cursor: 'default' }}
            />
            <Button
              size="small"
              variant="outlined"
              onClick={handleExit}
              startIcon={<ArrowDropDownIcon />}
            >
              Exit to all departments
            </Button>
          </Box>
        )}
        {!selectedDepartment && canManageAll && departments.length > 0 && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
              Filter by department:
            </Typography>
            <Chip
              label="All departments"
              color="default"
              onClick={handleExit}
              sx={{ cursor: 'pointer' }}
            />
            {departments.map((dept) => (
              <Chip
                key={dept}
                label={dept}
                color={selectedDepartment === dept ? 'primary' : 'default'}
                onClick={() => setSelectedDepartment(dept)}
                sx={{ cursor: 'pointer' }}
              />
            ))}
          </Box>
        )}

        {categories.length > 0 && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
              Filter by category:
            </Typography>
            <Chip
              label="All categories"
              color="default"
              onClick={() => setSelectedCategoryId(null)}
              sx={{ cursor: 'pointer' }}
            />
            {categories.map((category) => (
              <Chip
                key={category._id || category.id}
                label={category.name}
                color={
                  selectedCategoryId === (category._id || category.id)
                    ? 'primary'
                    : 'default'
                }
                onClick={() => setSelectedCategoryId(category._id || category.id)}
                sx={{ cursor: 'pointer' }}
              />
            ))}
          </Box>
        )}
      </Box>

      {/* Stats cards */}
      <Stack direction="row" spacing={2} sx={{ mb: 2, flexWrap: 'wrap' }}>
        <StatCard label="Total" value={stats.total} color="primary" />
        <StatCard label="Finished" value={stats.finished} color="success" />
        <StatCard label="To review" value={stats.toReview} color="info" />
        <StatCard label="Remaining" value={stats.remaining} color="warning" />
        <StatCard label="Critical (1 day)" value={stats.critical} color="error" />
        <StatCard label="Warning (3 days)" value={stats.warning} color="warning" />
      </Stack>

      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2, flexWrap: 'wrap' }}>
        <Button variant="outlined" onClick={refresh}>
          Refresh
        </Button>
        {canManageAll && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => openCreate('to-do')}
          >
            New Task
          </Button>
        )}
        {canManageCategories && (
          <Button
            variant="outlined"
            startIcon={<AddIcon />}
            onClick={() => setCategoriesOpen(true)}
          >
            New Category
          </Button>
        )}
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
              onAddTask={status === 'to-do' && canManageAll ? openCreate : undefined}
              onOpenDetails={setDetailsTask}
              emptyLabel={isSearching ? 'No matching tasks' : undefined}
            />
          ))}
        </Box>

        <BoardDragOverlay />
      </DndContext>

      <TaskDetailsDialog
        open={Boolean(detailsTask)}
        task={detailsTask}
        onClose={() => setDetailsTask(null)}
        onUpdated={(updatedTask) => {
          if (!updatedTask) return;
          setDetailsTask(updatedTask);
          setTasks((current) =>
            current.map((item) =>
              (item._id || item.id) === (updatedTask._id || updatedTask.id)
                ? updatedTask
                : item,
            ),
          );
        }}
      />

      <CreateTask
        open={createOpen}
        onClose={closeCreate}
        onCreated={refresh}
      />

      <ManageCategories
        open={categoriesOpen}
        categories={categories}
        onClose={() => setCategoriesOpen(false)}
        onChanged={async () => {
          await loadCategories();
          await refresh();
        }}
      />

      {moveNotice && (
        <Dialog open onClose={() => setMoveNotice(null)} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ fontWeight: 700 }}>{moveNotice.title}</DialogTitle>
          <DialogContent sx={{ pt: 0 }}>
            <DialogContentText>{moveNotice.message}</DialogContentText>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button variant="outlined" onClick={() => setMoveNotice(null)}>
              Close
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
}

function BoardDragOverlay() {
  const { active } = useDndContext();
  const task = active?.data?.current?.task;

  return (
    <DragOverlay
      dropAnimation={{
        duration: 180,
        easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)',
      }}
    >
      {task ? (
        <Box
          sx={{
            width: '100%',
            height: '100%',
            filter: (theme) =>
              `drop-shadow(0 18px 28px ${theme.alpha(
                theme.vars.palette.text.primary,
                0.28,
              )})`,
            pointerEvents: 'none',
          }}
        >
          <TaskCardContent task={task} preview />
        </Box>
      ) : null}
    </DragOverlay>
  );
}

function StatCard({ label, value, color }) {
  return (
    <Paper
      variant="outlined"
      sx={{
        p: 2,
        borderRadius: 3,
        minWidth: 140,
        display: 'flex',
        flexDirection: 'column',
        gap: 0.5,
      }}
    >
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="h5" sx={{ fontWeight: 700, color: `${color}.main` }}>
        {value}
      </Typography>
    </Paper>
  );
}
