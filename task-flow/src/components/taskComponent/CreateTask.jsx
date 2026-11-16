import useState from "react"

import { TextField, Button } from "@mui/material";
import { taskApi } from "../../services/api.js";

import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';

import { ButtonGroup } from '@mui/material/ButtonGroup'
// modal


function CreateTask() {


    const [error, setError] = useState(false);


    const handleCreateTask = async (e) => {
        e.preventDefault();
    };
    const handleCancelTask = (e) => {
        e.preventDefault();
    }
    return (
        <form sx={{ display: "flex", flexDirection: "column", gap: 2, p: 3, maxWidth: 400, mx: "auto" }}>
            <TextField
                id="outlined-basic"
                label="Task Title"
                name="title"
                variant="outlined"
                required
                placeholder="Task Title"
                fullWidth
                max-rows={4}
            />
            <TextField
                id="outlined-textarea"
                label="Description"
                name="description"
                placeholder="Task Desription"
                variant="outlined"
                multiline
                rows={3}
                fullWidth
                max-rows={3}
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
                 {/* Time */}
                 <TimePicker
                        label="Controlled picker"
                        value={value}
                        onChange={(newValue) => setValue(newValue)}
                    />
            </LocalizationProvider>
            <ButtonGroup>
                {/* Cancel */}
                <Button
                    variant="outlined"
                    size="medium"
                >Cancel</Button>

                {/* Submit */}
                <Button
                    variant="contained"
                    onClick={handleCreateTask}
                    disabled
                    size="large"
                >Create</Button>
            </ButtonGroup>


        </form>
    );
}

export default CreateTask;