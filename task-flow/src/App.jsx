

// main
import './App.css'

import   TaskBoard  from "./components/taskBoard.jsx"
import  Header  from "./components/Header.jsx"
import  SidePanel  from './components/sidePanel.jsx'

import CreateTask from './components/taskComponent/CreateTask.jsx'
// main panel
function App() {
    // routes for navigation
  return<>
      <Header />
      <SidePanel />
      <TaskBoard />    
      <CreateTask/>

      
  </>
  
}

export default App
