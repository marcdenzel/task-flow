import { useState } from 'react';
import { TextField, Button, ButtonGroup, Box , Alert} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';


import { taskApi } from '../../services/api.js';

function CreateTask() {
  // const [title, setTitle] = useState('');
  // const [description, setDescription] = useState('');
  // const [startDate, setStartDate] = useState(null);
  // const [endDate, setEndDate] = useState(null);
  // const [error, setError] = useState(false);


  const [task, setTask] = useState({
    title: "",
    description: "",
    startDate: null,
    endDate: null,
    error: false,
    loading: false
  });

  // create task
  const handleCreateTask = async (e) => {
    e.preventDefault();
      
    if (!task.title) {
        setTask.error(true);
        return;
      }

    try {

      await taskApi.createTask(task);
      console.log("Task created: ", task)

    } catch {
      setTask.error(true);
    }
  };
  // cancel
  const handleCancelTask = () => {
    setTask({
      title: "",
      description: "",
      startDate: null,
      deadline: null,
      error: false,
      loading: false
    })
  }

  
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
      {task.error && (<Alert severity="error">Please fill in title and deadline</Alert>)}
      <TextField
        id="outlined-basic"
        label="Task Title"
        name="title"
        variant="outlined"
        required
        placeholder="Task Title"
        fullWidth
        value={task.title}
        onChange={(e) => setTask({...task, title: e.target.value})}
        error={task.error}
        helperText={task.error ? 'Title is required' : ''}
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
        value={task.description}
        onChange={(e) => setTask({...task , description: e.target.value})}
      />
      {/* Date picker */}
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <DatePicker
          label="Start date"
          value={task.startDate}
          onChange={(newValue) => setTask.startDate(newValue)}
          fullWidth
          margin="normal"
          inputVariant="outlined"
        />
        <DatePicker
          label="End date"
          value={task.endDate}
          onChange={(newValue) => setTask.endDate(newValue)}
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
          disabled={!task.title}
          size="large"
        >
          Create
        </Button>
      </ButtonGroup>
    </Box>
  );
}

export default CreateTask;
