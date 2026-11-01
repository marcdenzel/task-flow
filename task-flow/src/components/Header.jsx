
import {SidePanel} from './sidePanel.jsx'
import {Button} from './Button.jsx';

function Header(){

    return <>
        <div>
            <input type="search" name="" id="" />
            <p>Bell icon</p>
        </div>

        <div>
            <h1>Engineering Board</h1>
            <p>Kanban board tadsasdasdas</p>
            <input type="search" name="" id="" />
        </div> 
        {/* List of teams */}
        <p>All Teams</p>
        <select name="" id="">
            <option value="">Engineering Team</option>
            <option value="">Marketing</option>
            <option value="">Game Development</option>
        </select>
        {/* List of members */}
        <p>All Members</p>
        <select name="" id="">
            <option value="">Shiro</option>
            <option value="">Kira</option>
            <option value="">Kiro</option>
        </select>
        
        <Button name="New Task"/>
    </>
}


export default Header;