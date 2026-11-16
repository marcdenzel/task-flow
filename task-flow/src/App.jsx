import { Routes, Route, Navigate } from 'react-router';
import AppLayout from './components/AppLayout.jsx';
import Board from './components/Board.jsx';
import MyTask from './components/MyTask.jsx';

function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<Board />} />
        <Route path="/my-tasks" element={<MyTask />} />
        <Route path="/team" element={<Board />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppLayout>
  );
}

export default App;
