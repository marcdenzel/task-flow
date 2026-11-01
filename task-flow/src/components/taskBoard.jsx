

import  { taskComponent } from './taskComponent'

//main display for diff types of task
function TaskBoard(){
    return<table>
        <tr>
            {/* TAsks Catergory and display all task */}
            {/* Inprogress*/}
            <td>
                <taskComponent />
            </td>
            {/* To-Do*/}
            <td></td>
            {/* To Review*/}
            <td></td>
            {/*Finished*/}
            <td></td>
        </tr>
        
    </table>
}

export default TaskBoard;