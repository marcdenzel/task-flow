import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import {
  formatDuration,
  formatTaskDate,
  getCurrentStatusDuration,
  TASK_STATUS_COLORS,
  TASK_STATUS_LABELS,
} from '../../utils/taskTime.js';

function TaskDetailsDialog({ open, task, onClose }) {
  if (!task) return null;

  const checkpoints = task.checkpoints || [];
  const lastCheckpoint = checkpoints[checkpoints.length - 1] || null;
  const statusColor = TASK_STATUS_COLORS[task.status] || 'default';

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>
        {task.taskTitle}
      </DialogTitle>
      <DialogContent dividers sx={{ minWidth: 320 }}>
        {task.taskDescription && (
          <>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              Description
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {task.taskDescription}
            </Typography>
          </>
        )}

        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', mb: 2 }}>
          <Chip
            size="small"
            label={TASK_STATUS_LABELS[task.status] || task.status}
            color={statusColor}
          />
          <Chip
            size="small"
            label={`Started ${formatTaskDate(task.startDate)}`}
            color="default"
            sx={{ fontSize: 11.5 }}
          />
          <Chip
            size="small"
            label={`Due ${formatTaskDate(task.deadline)}`}
            color="default"
            sx={{ fontSize: 11.5 }}
          />
          <Chip
            size="small"
            label={`In status ${formatDuration(getCurrentStatusDuration(task))}`}
            color={statusColor}
            sx={{ fontSize: 11.5 }}
          />
        </Stack>

        <Divider sx={{ mb: 1 }} />
        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          Status history
        </Typography>

        {checkpoints.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>
            No history recorded.
          </Typography>
        ) : (
          <List dense>
            {checkpoints.map((checkpoint, index) => {
              const previous = checkpoints[index - 1];
              const isFirst = index === 0;
              const statusLabel =
                TASK_STATUS_LABELS[checkpoint.status] ||
                checkpoint.status;

              return (
                <ListItem
                  key={index}
                  sx={{ py: 0.75, borderRadius: 1, '&:hover': { bgcolor: 'action.hover' } }}
                >
                  <Box
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      bgcolor: TASK_STATUS_COLORS[checkpoint.status]
                        ? `${TASK_STATUS_COLORS[checkpoint.status]}.main`
                        : 'text.secondary',
                      mr: 1,
                      flexShrink: 0,
                    }}
                  />
                  <ListItemText
                    primary={
                      <>
                        {isFirst
                          ? `Created in ${statusLabel}`
                          : `Moved to ${statusLabel}`}
                      </>
                    }
                    secondary={
                      <>
                        {isFirst
                          ? formatTaskDate(checkpoint.changedAt)
                          : `${formatTaskDate(checkpoint.changedAt)} · spent ${formatDuration(
                              checkpoint.durationMs,
                            )} in ${
                              TASK_STATUS_LABELS[previous?.status] ||
                              previous?.status ||
                              'previous status'
                            }`}
                      </>
                    }
                    slotProps={{
                      primary: { sx: { fontWeight: 600, fontSize: 13.5 } },
                      secondary: { sx: { fontSize: 12, color: 'text.secondary' } },
                    }}
                  />
                </ListItem>
              );
            })}
          </List>
        )}

        <Box sx={{ mt: 1, pt: 1, borderTop: '1px solid', borderColor: 'divider' }}>
          <Typography variant="body2" color="text.secondary">
            Currently in{' '}
            <Typography
              variant="body2"
              component="span"
              sx={{
                fontWeight: 700,
                color: `${statusColor}.main`,
                textTransform: 'capitalize',
              }}
            >
              {TASK_STATUS_LABELS[lastCheckpoint?.status] || task.status}
            </Typography>{' '}
            for {formatDuration(getCurrentStatusDuration(task))}.
          </Typography>
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button variant="outlined" onClick={onClose}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default TaskDetailsDialog;
