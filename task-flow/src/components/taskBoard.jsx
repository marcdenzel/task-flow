


//main display for diff types of task
function TaskBoard({taskCategory , task}){
    return<table>
        <tr>
            {/* TAsks Catergory and display all task */}
            {/* Inprogress*/}
            <td>{task}</td>
            {/* To-Do*/}
            <td>{task}</td>
            {/* To Review*/}
            <td>{task}</td>
            {/*Finished*/}
            <td>{task}</td>
        </tr>
        
    </table>
}

export default TaskBoard;