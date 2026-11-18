import { useState } from 'react';
import { TextField, Button, ButtonGroup, Box } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { taskApi } from '../../services/api.js';

function CreateTask() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [error, setError] = useState(false);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!title) {
      setError(true);
      return;
    }
    try {
      await taskApi.createTask({ title, description, startDate, endDate });
      setTitle('');
      setDescription('');
      setStartDate(null);
      setEndDate(null);
      setError(false);
    } catch {
      setError(true);
    }
  };

  const handleCancelTask = (e) => {
    e.preventDefault();
    setTitle('');
    setDescription('');
    setStartDate(null);
    setEndDate(null);
    setError(false);
  };

  return (
    <Box
      component="form"
      onSubmit={handleCreateTask}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        p: 3,
        maxWidth: 400,
        mx: 'auto',
      }}
    >
      <TextField
        id="outlined-basic"
        label="Task Title"
        name="title"
        variant="outlined"
        required
        placeholder="Task Title"
        fullWidth
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        error={error}
        helperText={error ? 'Title is required' : ''}
      />
      <TextField
        id="outlined-textarea"
        label="Description"
        name="description"
        placeholder="Task Description"
        variant="outlined"
        multiline
        rows={3}
        fullWidth
        maxRows={3}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <DatePicker
          label="Start date"
          value={startDate}
          onChange={(newValue) => setStartDate(newValue)}
          fullWidth
          margin="normal"
          inputVariant="outlined"
        />
        <DatePicker
          label="End date"
          value={endDate}
          onChange={(newValue) => setEndDate(newValue)}
          fullWidth
          margin="normal"
          inputVariant="outlined"
        />
      </LocalizationProvider>
      <ButtonGroup>
        <Button
          type="button"
          variant="outlined"
          size="medium"
          onClick={handleCancelTask}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="contained"
          onClick={handleCreateTask}
          disabled={!title}
          size="large"
        >
          Create
        </Button>
      </ButtonGroup>
    </Box>
  );
}

export default CreateTask;
