import { TextField, Button } from "@mui/material";
import { taskApi } from "../../services/api.js";

import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';

// modal
function CreateTask() {

    const handleCreateTask = async (e) => {};

    return (
        <form  sx={{ display: "flex", flexDirection: "column", gap: 2, p: 3, maxWidth: 400, mx: "auto" }}>
            <TextField
                id="outlined-basic"
                label="Task Title"
                name="title"
                variant="outlined"
                required
                fullWidth
            />
            <TextField
                id="outlined-basic-multiline"
                label="Description"
                name="description"
                variant="outlined"
                multiline
                rows={3}
                fullWidth
            />

            <Button type="submit" variant="contained" sx={{ mt: 1 }}>
                Create Task
            </Button>
            
             <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker></DatePicker>
            </LocalizationProvider>
            {/* Cancel */}
            <Button variant="text">Cancel</Button>
            {/* Submit */}
            <Button variant="outlined">Submit</Button>
        </form>
    );
}

export default CreateTask;