import { Routes, Route, Navigate } from 'react-router';

import AppLayout from './components/AppLayout.jsx';
import Board from './components/Board.jsx';
import MyTask from './components/MyTask.jsx';
import Login from './auth/Login.jsx';
import Register from './auth/Register.jsx';
import ProtectedRoute from './auth/ProtectedRoute.jsx';
import AdminUsers from './components/AdminComponent/AdminUsers.jsx';
import Teams from './components/teamComponent/Teams.jsx';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<AppLayout><Board /></AppLayout>} />
        <Route path="/my-tasks" element={<AppLayout><MyTask /></AppLayout>} />
        <Route path="/team" element={<AppLayout><Teams /></AppLayout>} />
        <Route element={<ProtectedRoute roles={['admin']} />}>
          <Route path="/admin/users" element={<AppLayout><AdminUsers /></AppLayout>} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;

