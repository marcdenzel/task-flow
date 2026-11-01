

import { useState} from 'react'
import  { Button } from "./Button"


// The task
function taskComponent(){
    const [task, setTask] = useState({
        taskTitle: "",
        category: "",
        taskDescription: ""
    });
    return<>
        <h1>Create Task</h1>

        <h2>Enter Title</h2>
        <input name="" id="" />
        <br></br>
        
        <h2>Enter Description</h2>
        <textarea name="" id=""></textarea>
        <br></br>

        <select name="" id="">
            <option value="inProgress">In-Progress</option>
            <option value="toDo">To-do</option>
            <option value="finished">Finished</option>
        </select>
        <Button 
        
        
        />
    </>
}


export default taskComponent;