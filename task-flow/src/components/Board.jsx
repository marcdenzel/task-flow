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
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { useTasks } from '../hooks/useTasks.js';
import { taskApi, categoryApi } from '../services/api.js';
import {
  useColumns,
} from '../context/ColumnsContext.jsx';
import { computeTaskStats } from '../utils/taskStats.js';
import { canViewAllBoards, canMarkTaskFinished } from '../utils/privileges.js';
import CreateTask from './taskComponent/CreateTask.jsx';
import TaskCard, { TaskCardContent } from './taskComponent/TaskCard.jsx';
import TaskDetailsDialog from './taskComponent/TaskDetailsDialog.jsx';
import { useAuth } from '../auth/AuthContext.jsx';
import { useTaskSearch } from '../context/TaskSearchContext.jsx';
import { filterTasksByQuery } from '../utils/taskSearch.js';
import ManageCategories from './taskComponent/ManageCategories.jsx';
import ManageColumns from './taskComponent/ManageColumns.jsx';
import StatStrip from './StatStrip.jsx';

function BoardColumn({
  status,
  label,
  color,
  tasks,
  onAddTask,
  onOpenDetails,
  emptyLabel,
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <Paper
      ref={setNodeRef}
      variant="outlined"
      sx={{
        p: 1.5,
        minHeight: 360,
        bgcolor: isOver ? 'action.hover' : 'background.paper',
        borderColor: isOver ? 'primary.main' : 'divider',
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        transition: 'border-color 150ms ease, background-color 150ms ease',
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
              bgcolor: `${color || 'default'}.main`,
              flexShrink: 0,
            }}
          />
          <Typography variant="subtitle2" fontWeight={700}>
            {label}
          </Typography>
        </Box>
        <Box
          component="span"
          sx={{
            px: 0.75,
            py: 0.25,
            borderRadius: 0.75,
            bgcolor: 'action.hover',
            color: 'text.secondary',
            fontSize: 11,
            fontWeight: 600,
            lineHeight: 1.4,
          }}
        >
          {tasks.length}
        </Box>
      </Box>

      <Box sx={{ flex: 1, minHeight: 0, overflow: 'visible' }}>
        {tasks.length === 0 ? (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ textAlign: 'center', color: 'text.secondary', py: 3 }}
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
            size="small"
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
  const {
    columns: boardColumns,
    colors: statusColors,
    firstKey,
    doneKey,
    doneLabel,
    beforeDoneLabel,
    canManage: canManageColumns,
  } = useColumns();
  const { query: taskQuery } = useTaskSearch();

  const [createOpen, setCreateOpen] = useState(false);
  const [detailsTask, setDetailsTask] = useState(null);
  const [moveError, setMoveError] = useState('');
  const [moveNotice, setMoveNotice] = useState(null);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [categories, setCategories] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [columnsOpen, setColumnsOpen] = useState(false);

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

  const stats = useMemo(
    () => computeTaskStats(filteredTasks, doneKey),
    [filteredTasks, doneKey],
  );

  const groupedByStatus = useMemo(() => {
    const grouped = Object.fromEntries(
      boardColumns.map((c) => [c.key, []]),
    );
    filteredTasks.forEach((task) => {
      const key = grouped[task.status] ? task.status : firstKey;
      if (grouped[key]) grouped[key].push(task);
    });
    return grouped;
  }, [filteredTasks, boardColumns, firstKey]);

  const handleDragEnd = async ({ active, over }) => {
    if (!over) return;

    const task = active.data.current?.task;
    const nextStatus = over.id;

    if (!task || !boardColumns.some((c) => c.key === nextStatus)) return;
    if (task.status === nextStatus) return;

    // Pre-check so we don't optimistically move a card the user can't finish.
    if (nextStatus === doneKey && task.status === firstKey) {
      setMoveNotice({
        title: `Move to ${beforeDoneLabel} first`,
        message: `A task must be moved to ${beforeDoneLabel} before it can be marked as ${doneLabel}.`,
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

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        sx={{
          mb: 2,
          alignItems: { xs: 'stretch', sm: 'center' },
          justifyContent: 'space-between',
          flexWrap: 'wrap',
        }}
      >
        <Stack direction="row" spacing={1.5} sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
          {canManageAll && departments.length > 0 && (
            <TextField
              select
              size="small"
              label="Department"
              value={selectedDepartment || 'all'}
              onChange={(event) => setSelectedDepartment(event.target.value === 'all' ? null : event.target.value)}
              selectProps={{ MenuProps: { variant: 'outlined' } }}
              sx={{ minWidth: 200 }}
            >
              <MenuItem value="all">All departments</MenuItem>
              {departments.map((dept) => (
                <MenuItem key={dept} value={dept}>
                  {dept}
                </MenuItem>
              ))}
            </TextField>
          )}
          {categories.length > 0 && (
            <TextField
              select
              size="small"
              label="Category"
              value={activeCategoryId || 'all'}
              onChange={(event) => setSelectedCategoryId(event.target.value === 'all' ? null : event.target.value)}
              selectProps={{ MenuProps: { variant: 'outlined' } }}
              sx={{ minWidth: 200 }}
            >
              <MenuItem value="all">All categories</MenuItem>
              {categories.map((category) => (
                <MenuItem key={category._id || category.id} value={category._id || category.id}>
                  {category.name}
                </MenuItem>
              ))}
            </TextField>
          )}
        </Stack>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
          <Button variant="outlined" onClick={refresh}>
            Refresh
          </Button>
          {canManageAll && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => openCreate('to-do')}>
              New Task
            </Button>
          )}
          {canManageCategories && (
            <Button variant="outlined" onClick={() => setCategoriesOpen(true)}>
              Categories
            </Button>
          )}
          {canManageColumns && (
            <Button variant="outlined" onClick={() => setColumnsOpen(true)}>
              Columns
            </Button>
          )}
        </Stack>
      </Stack>

      <StatStrip
        sx={{ mb: 2 }}
        items={[
          { label: 'Total', value: stats.total },
          { label: 'Finished', value: stats.finished },
          { label: 'To review', value: stats.toReview },
          { label: 'Remaining', value: stats.remaining },
          { label: 'Critical (1 day)', value: stats.critical, tone: stats.critical > 0 ? 'error' : undefined },
          { label: 'Warning (3 days)', value: stats.warning, tone: stats.warning > 0 ? 'warning' : undefined },
        ]}
      />

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setMoveError('')}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              md: `repeat(${Math.max(boardColumns.length, 1)}, minmax(250px, 1fr))`,
            },
            minWidth: {
              md: `${Math.max(boardColumns.length, 1) * 250}px`,
            },
            gap: 2,
            alignItems: 'start',
            overflowX: { md: 'auto' },
            pb: 1,
          }}
        >
          {boardColumns.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
              No board columns configured.
            </Typography>
          ) : (
            boardColumns.map((column) => (
              <BoardColumn
                key={column.key}
                status={column.key}
                label={column.label}
                color={statusColors[column.key] || 'default'}
                tasks={groupedByStatus[column.key] || []}
                onAddTask={
                  column.key === firstKey && canManageAll
                    ? openCreate
                    : undefined
                }
                onOpenDetails={setDetailsTask}
                emptyLabel={isSearching ? 'No matching tasks' : undefined}
              />
            ))
          )}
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

      <ManageColumns
        open={columnsOpen}
        onClose={() => setColumnsOpen(false)}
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
        duration: 150,
        easing: 'ease',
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
