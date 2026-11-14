import { TextField, Button } from "@mui/material";
import { taskApi } from "../../services/api.js";

import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';

import { ButtonGroup } from '@mui/material/ButtonGroup'
// modal
function CreateTask() {

    const handleCreateTask = async (e) => {
        e.preventDefault();
    };

    return (
        <form sx={{ display: "flex", flexDirection: "column", gap: 2, p: 3, maxWidth: 400, mx: "auto" }}>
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

            <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                    slotProps={{
                        textField: {
                            variant: 'outlined',
                            fullWidth: true
                        }
                    }
                    }
                    label="Due Date"
                    value={dueDate}
                    inputFormat="DD/MM/YYYY"
                >
                </DatePicker>
            </LocalizationProvider>

            <ButtonGroup>
                {/* Cancel */}
                <Button variant="text">Cancel</Button>
                {/* Submit */}
                <Button variant="outlined">Create Task</Button>
            </ButtonGroup>


        </form>
    );
}

export default CreateTask;