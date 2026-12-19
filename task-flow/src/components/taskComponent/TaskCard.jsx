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
  formatTaskDateShort,
  TASK_REVIEW_LABEL,
  TASK_REVIEW_COLOR,
} from '../../utils/taskTime.js';
import { isToReview, isDone, isCritical, isWarning } from '../../utils/taskStats.js';
import { useColumns } from '../../context/ColumnsContext.jsx';

function TaskCardContent({ task, onOpenDetails, dragHandle, preview = false }) {
  const { doneKey } = useColumns();
  const critical = !isDone(task.status, doneKey) && isCritical(task.deadline);
  const warning = !isDone(task.status, doneKey) && isWarning(task.deadline);
  const dueLabel = task.deadline
    ? `Due ${formatTaskDateShort(task.deadline)}`
    : 'No due date';

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 1.5,
        bgcolor: 'background.paper',
        borderColor: 'divider',
        position: 'relative',
        height: preview ? '100%' : undefined,
        zIndex: 1,
        cursor: preview ? 'grabbing' : 'default',
        transition: 'border-color 150ms ease, background-color 150ms ease',
        '&:hover': {
          borderColor: 'primary.main',
          bgcolor: 'action.hover',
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

      <Stack direction="row" spacing={0.75} sx={{ flexWrap: 'wrap' }}>
        {task.category?.name && (
          <Chip size="small" label={task.category.name} variant="outlined" />
        )}
        <Chip
          size="small"
          variant="outlined"
          label={dueLabel}
          color={critical ? 'error' : warning ? 'warning' : 'default'}
        />
        {isToReview(task, doneKey) && (
          <Chip size="small" label={TASK_REVIEW_LABEL} color={TASK_REVIEW_COLOR} />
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
      sx={{ cursor: 'grab', touchAction: 'none', color: 'text.secondary', '&:hover': { color: 'text.primary' } }}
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
