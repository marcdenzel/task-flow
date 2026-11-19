import { useState } from 'react';
import { TextField, Button, Box, Alert, Stack } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';

import { taskApi } from '../../services/api.js';

const emptyTask = { title: '', description: '', deadline: null };

function CreateTask() {
  const [task, setTask] = useState({ ...emptyTask });
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);

  const clearError = (field) => {
    setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    setSubmitError('');
  };

  // create task
  const handleCreateTask = async (e) => {
    e.preventDefault();

    const nextErrors = {};
    if (!task.title.trim()) nextErrors.title = 'Title is required';
    if (!task.deadline) nextErrors.deadline = 'Deadline is required';

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setSubmitError('Please fill in the highlighted fields.');
      return;
    }

    setLoading(true);
    setSubmitError('');

    try {
      await taskApi.createTask({
        taskTitle: task.title.trim(),
        taskDescription: task.description.trim(),
        deadline: task.deadline.toDate(),
      });

      setTask({ ...emptyTask });
      setFieldErrors({});
    } catch {
      setSubmitError('Could not create the task. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // cancel
  const handleCancelTask = () => {
    setTask({ ...emptyTask });
    setFieldErrors({});
    setSubmitError('');
  };

  return (
    <Box
      component="form"
      onSubmit={handleCreateTask}
      noValidate
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        p: 3,
        maxWidth: 400,
        mx: 'auto',
      }}
    >
      {submitError && (
        <Alert severity="error" role="alert">
          {submitError}
        </Alert>
      )}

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
        inputProps={{ maxLength: 80 }}
      />

      <TextField
        id="task-description"
        label="Description"
        name="description"
        placeholder="Task Description"
        variant="outlined"
        multiline
        rows={3}
        maxRows={3}
        fullWidth
        value={task.description}
        onChange={(e) => {
          setTask((prev) => ({ ...prev, description: e.target.value }));
        }}
        inputProps={{ maxLength: 80 }}
      />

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

      <Stack direction="row" spacing={1} justifyContent="flex-end">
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
      </Stack>
    </Box>
  );
}

export default CreateTask;
