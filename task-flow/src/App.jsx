// main
import './App.css';



import { Routes , Route} from "react-routes"

// componentsa
import Header from "./components/Header.jsx"
import SidePanel from "./components/sidePanel.jsx"

// main panel
function App() {


  return <Routes>
    <Route path="/" element={<Header />}/>
    <Route path="/" element={<SidePanel />}/>
  </Routes>;
}

export default App;
