// main
import './App.css';



import { Routes , Route} from "react-routes"

// componentsa



//Board -> My Task -> Members

// main panel
function App() {

  return <Routes>
    <Route path="/" element={<Board />}/>
    <Route path="/" element={<MyTask />}/>
  </Routes>;
}

export default App;
