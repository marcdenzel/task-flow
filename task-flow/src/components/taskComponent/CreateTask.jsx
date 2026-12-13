import { useCallback, useEffect, useState } from 'react';

import {
  TextField,
  Button,
  Box,
  Alert,
  Typography,
  MenuItem,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';

import { taskApi, categoryApi } from '../../services/api.js';
import { TASK_STATUS_LABELS } from '../../utils/taskTime.js';

const emptyTask = { title: '', description: '', deadline: null, category: '' };

function CreateTask({ open = false, onClose, onCreated, initialStatus = 'to-do' }) {
  const [task, setTask] = useState({ ...emptyTask });
  const [categories, setCategories] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);

  const clearError = (field) => {
    setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    setSubmitError('');
  };

  const loadCategories = useCallback(async () => {
    try {
      const { data } = await categoryApi.getAll();
      setCategories(Array.isArray(data) ? data : []);
    } catch {
      setCategories([]);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const bootstrap = async () => {
      await loadCategories();
    };
    void bootstrap();
  }, [open, loadCategories]);

  // create task
  const handleCreateTask = async (e) => {
    e.preventDefault();

    const nextErrors = {};
    const title = task.title.trim();
    const description = task.description.trim();

    if (!title) {
      nextErrors.title = 'Title is required';
    } else if (title.length < 5) {
      nextErrors.title = 'Title must be at least 5 characters';
    } else if (title.length > 80) {
      nextErrors.title = 'Title must be 80 characters or fewer';
    }

    if (description && description.length < 5) {
      nextErrors.description = 'Description must be at least 5 characters';
    } else if (description.length > 80) {
      nextErrors.description = 'Description must be 80 characters or fewer';
    }

    if (!task.deadline) {
      nextErrors.deadline = 'Deadline is required';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setSubmitError('Please fill in the highlighted fields.');
      return;
    }

    setLoading(true);
    setSubmitError('');

    try {
      await taskApi.createTask({
        taskTitle: title,
        taskDescription: description || undefined,
        deadline: task.deadline.toDate(),
        status: initialStatus,
        category: task.category || null,
      });

      setTask({ ...emptyTask });
      setFieldErrors({});
      onCreated?.();
      onClose?.();
    } catch (err) {
      setSubmitError(
        err?.response?.data?.message || 'Could not create the task. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (loading) return;

    setTask({ ...emptyTask });
    setFieldErrors({});
    setSubmitError('');
    onClose?.();
  };

  // cancel
  const handleCancelTask = () => {
    handleClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <Box component="form" onSubmit={handleCreateTask} noValidate sx={{ p: 3 }}>
        {submitError && (
          <Alert severity="error" role="alert" sx={{ mb: 2 }}>
            {submitError}
          </Alert>
        )}

        <DialogTitle sx={{ fontWeight: 700, mb: 1 }}>
          Create task
        </DialogTitle>

        <DialogContent dividers sx={{ pt: 0 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            The start date is recorded automatically when the task is created.
            This task will start in <strong>{TASK_STATUS_LABELS[initialStatus] || 'To Do'}</strong>.
          </Typography>

          <TextField
            id="task-title"
            label="Task Title"
            name="title"
            variant="outlined"
            required
            placeholder="Task Title"
            fullWidth
            value={task.title}
            onChange={(e) => {
              setTask((prev) => ({ ...prev, title: e.target.value }));
              clearError('title');
            }}
            error={Boolean(fieldErrors.title)}
            helperText={fieldErrors.title}
            slotProps={{ htmlInput: { maxLength: 80 } }}
            sx={{ mb: 2 }}
          />

          <TextField
            id="task-description"
            label="Description"
            name="description"
            placeholder="Task Description"
            variant="outlined"
            multiline
            maxRows={3}
            fullWidth
            value={task.description}
            onChange={(e) => {
              setTask((prev) => ({ ...prev, description: e.target.value }));
              clearError('description');
            }}
            error={Boolean(fieldErrors.description)}
            helperText={fieldErrors.description}
            slotProps={{ htmlInput: { maxLength: 80 } }}
            sx={{ mb: 2 }}
          />

          <TextField
            select
            label="Category"
            value={task.category || ''}
            onChange={(e) => {
              setTask((prev) => ({ ...prev, category: e.target.value }));
              clearError('category');
            }}
            fullWidth
            sx={{ mb: 2 }}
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

          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
              label="Deadline"
              name="deadline"
              value={task.deadline}
              onChange={(value) => {
                setTask((prev) => ({ ...prev, deadline: value }));
                clearError('deadline');
              }}
              minDate={dayjs().add(1, 'hour')}
              slotProps={{
                textField: {
                  fullWidth: true,
                  required: true,
                  error: Boolean(fieldErrors.deadline),
                  helperText: fieldErrors.deadline,
                },
              }}
            />
          </LocalizationProvider>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            type="button"
            variant="outlined"
            onClick={handleCancelTask}
            disabled={loading}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            variant="contained"
            disabled={loading}
          >
            {loading ? 'Creating…' : 'Create'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}

export default CreateTask;
