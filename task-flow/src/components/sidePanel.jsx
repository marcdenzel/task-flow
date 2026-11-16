

import Box from '@mui/material/Box';
import { Typography } from '@mui/material';
import Dividerfrom from '@mui/material';



const drawerWidth = 300;

function SidePanel() {

  const { window } = props;

  const [mobileOpen, setMobileOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  //helper func
  const handleDrawerClose = () => {
    setIsClosing(true);
    setMobileOpen(false);
  }

  const handleDrawerTransitionEnd = () => {
    setIsClosing(false);
  }

  const handleDrawerToggle = () => {
    if (!isClosing) {
      setMobileOpen(!mobileOpen);
    }
  }


  return <Box>
    <Typography variant="h2" component="h2">
      Task Flow  
    </Typography>
    <Divider />  

    </Box>
}


export default SidePanel;

//  <h2>Task Flow</h2>
//     <select name="" id="">
//       <option value="">
//         <ul>
//           <li>Board</li>
//           <li>My Task</li>
//           <li>Team</li>
//         </ul>
//       </option>
//     </select>

//     <br></br>
//     <p>Teams</p>
//     <ul>
//       <li>Front End Engineer</li>
//       <li>Back End Engineer</li>
//       <li>Quality Assurance</li>
//     </ul>
//     <br></br>
//     <p>Online Engineers</p>
//     <ul>
//       <li>Shiro</li>
//       <li>Kira</li>
//       <li>Johnny Joestar</li>
//     </ul>