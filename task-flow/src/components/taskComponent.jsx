import { useState} from 'react'

// The task
function taskComponent(){
    
    const [task , setTask] = useState();

    return<>
        <h1>Create Task</h1>

        <h2>Enter Title</h2>
        <input name="" id="" />
        <br></br>
        
        <h2>Enter Description</h2>
        <textarea name="" id=""></textarea>
        <br></br>

        <select name="" id="">
            <option value="">In-Progress</option>
            <option value="">To-do</option>
            <option value="">To Review</option>
            <option value="">Finished</option>
        </select>        
    </>
}


export default taskComponent;