import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';

import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import {
  formatDuration,
  formatTaskDateShort,
  getCurrentStatusDuration,
  TASK_STATUS_COLORS,
  TASK_REVIEW_LABEL,
  TASK_REVIEW_COLOR,
} from '../../utils/taskTime.js';
import { isToReview } from '../../utils/taskStats.js';

function TaskCardContent({ task, onOpenDetails, dragHandle, preview = false }) {
  const statusColor = TASK_STATUS_COLORS[task.status] || 'default';
  const durationMs = getCurrentStatusDuration(task);

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 1.5,
        borderRadius: 2,
        bgcolor: 'background.paper',
        borderColor: 'divider',
        position: 'relative',
        height: preview ? '100%' : undefined,
        zIndex: 1,
        cursor: preview ? 'grabbing' : 'default',
        willChange: 'transform',
        transition:
          'transform 160ms ease, box-shadow 160ms ease, border-color 160ms ease',
        '&:hover': {
          transform: 'translateY(-3px)',
          boxShadow: 6,
          borderColor: `${statusColor}.main`,
          zIndex: 5,
        },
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
        <Typography
          variant="body2"
          fontWeight={700}
          noWrap
          sx={{ flex: 1, minWidth: 0, mr: 1 }}
        >
          {task.taskTitle}
        </Typography>
        {dragHandle ??
          (preview ? (
            <IconButton
              size="small"
              aria-hidden
              tabIndex={-1}
              sx={{ visibility: 'hidden', color: 'text.secondary' }}
            >
              <DragIndicatorIcon fontSize="small" />
            </IconButton>
          ) : null)}
      </Box>

      {task.taskDescription && (
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            fontSize: 12.5,
            mb: 1.5,
            lineHeight: 1.4,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {task.taskDescription}
        </Typography>
      )}

      <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
        {task.category?.name && (
          <Chip
            size="small"
            label={task.category.name}
            variant="outlined"
            sx={{ fontSize: 11 }}
          />
        )}
        <Chip
          size="small"
          label={`Started ${formatTaskDateShort(task.startDate)}`}
          color="default"
          sx={{ fontSize: 11 }}
        />
        <Chip
          size="small"
          label={`Due ${formatTaskDateShort(task.deadline)}`}
          color="default"
          sx={{ fontSize: 11 }}
        />
        <Chip
          size="small"
          label={`In status ${formatDuration(durationMs)}`}
          color={statusColor}
          sx={{ fontSize: 11 }}
        />
        {isToReview(task) && (
          <Chip
            size="small"
            label={TASK_REVIEW_LABEL}
            color={TASK_REVIEW_COLOR}
            sx={{ fontSize: 11 }}
          />
        )}
      </Stack>

      <Box
        sx={{
          mt: 1.5,
          display: 'flex',
          justifyContent: 'flex-end',
          ...(preview && { visibility: 'hidden' }),
        }}
      >
        <Button
          size="small"
          variant="outlined"
          onClick={() => onOpenDetails?.(task)}
          sx={{ px: 1 }}
        >
          Details
        </Button>
      </Box>
    </Paper>
  );
}

function TaskCard({ task, onOpenDetails }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: task._id || task.id,
    data: { task },
  });

  const style = transform
    ? { transform: CSS.Translate.toString(transform) }
    : undefined;

  const dragHandle = (
    <IconButton
      ref={setActivatorNodeRef}
      {...listeners}
      {...attributes}
      size="small"
      aria-label={`Move ${task.taskTitle}`}
      sx={{ cursor: 'grab', touchAction: 'none', color: 'text.secondary' }}
    >
      <DragIndicatorIcon fontSize="small" />
    </IconButton>
  );

  return (
    <Box
      ref={setNodeRef}
      style={style}
      sx={{
        mb: 1.5,
        opacity: isDragging ? 0.35 : 1,
        transition: 'opacity 150ms ease',
      }}
    >
      <TaskCardContent
        task={task}
        onOpenDetails={onOpenDetails}
        dragHandle={dragHandle}
      />
    </Box>
  );
}

export { TaskCardContent };
export default TaskCard;
