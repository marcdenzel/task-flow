import { useCallback, useEffect, useState } from 'react';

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
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { taskApi, categoryApi } from '../../services/api.js';
import {
  formatDuration,
  formatTaskDate,
  getCurrentStatusDuration,
  TASK_REVIEW_LABEL,
  TASK_REVIEW_COLOR,
} from '../../utils/taskTime.js';
import { isToReview } from '../../utils/taskStats.js';
import { useColumns } from '../../context/ColumnsContext.jsx';

function TaskDetailsDialog({ open, task, onClose, onUpdated, showCategory = true }) {
  const {
    labels: statusLabels,
    colors: statusColors,
    doneKey,
  } = useColumns();
  const [categories, setCategories] = useState([]);
  const [categorySaving, setCategorySaving] = useState(false);
  const [categoryError, setCategoryError] = useState('');

  const loadCategories = useCallback(async () => {
    try {
      const { data } = await categoryApi.getAll();
      setCategories(Array.isArray(data) ? data : []);
    } catch {
      setCategories([]);
    }
  }, []);

  useEffect(() => {
    if (!open || !showCategory) return;
    const bootstrap = async () => {
      await loadCategories();
    };
    void bootstrap();
  }, [open, showCategory, loadCategories]);

  if (!task) return null;

  const checkpoints = task.checkpoints || [];
  const lastCheckpoint = checkpoints[checkpoints.length - 1] || null;

  const handleCategoryChange = async (e) => {
    const value = e.target.value;
    setCategoryError('');
    setCategorySaving(true);
    try {
      const { data } = await taskApi.updateTask(task._id || task.id, {
        category: value || null,
      });
      setCategorySaving(false);
      onUpdated?.(data?.taskToUpdate);
    } catch (err) {
      setCategorySaving(false);
      setCategoryError(
        err?.response?.data?.message || 'Could not update the category.',
      );
    }
  };
  const statusColor = statusColors[task.status] || 'default';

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
            label={statusLabels[task.status] || task.status}
            color={statusColor}
          />
          {isToReview(task, doneKey) && (
            <Chip
              size="small"
              label={TASK_REVIEW_LABEL}
              color={TASK_REVIEW_COLOR}
            />
          )}
          {showCategory && task.category?.name && (
            <Chip
              size="small"
              label={task.category.name}
              variant="outlined"
              sx={{ fontSize: 11.5 }}
            />
          )}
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

        {showCategory && categoryError && (
          <Typography variant="body2" color="error" sx={{ mb: 1 }}>
            {categoryError}
          </Typography>
        )}

        {showCategory && (
          <TextField
            select
            size="small"
            label="Category"
            value={task.category?._id || task.category || ''}
            disabled={categorySaving || categories.length === 0}
            onChange={handleCategoryChange}
            sx={{ minWidth: 220, mb: 2 }}
          >
            <MenuItem value="">No category</MenuItem>
            {categories.map((category) => (
              <MenuItem
                key={category._id || category.id}
                value={category._id || category.id}
              >
                {category.name}
              </MenuItem>
            ))}
          </TextField>
        )}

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
                statusLabels[checkpoint.status] ||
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
                      bgcolor: statusColors[checkpoint.status]
                        ? `${statusColors[checkpoint.status]}.main`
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
                              statusLabels[previous?.status] ||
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
              {statusLabels[lastCheckpoint?.status] || task.status}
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
