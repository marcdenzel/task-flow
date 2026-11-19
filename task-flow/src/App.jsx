import { Routes, Route, Navigate } from 'react-router';

import AppLayout from './components/AppLayout.jsx';
import Board from './components/Board.jsx';
import MyTask from './components/MyTask.jsx';

function App() {
  return (
    <Routes>
      <Route path="/" element={<AppLayout><Board /></AppLayout>} />
      <Route path="/my-tasks" element={<AppLayout><MyTask /></AppLayout>} />
      <Route path="/team" element={<AppLayout><Board /></AppLayout>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;

// TODO: wire your auth (Login/Register routes + ProtectedRoute) here.
// Example:
//
//   import ProtectedRoute from './auth/ProtectedRoute.jsx';
//   import Login from './auth/Login.jsx';
//   import Register from './auth/Register.jsx';
//
//   <Route path="/login" element={<Login />} />
//   <Route path="/register" element={<Register />} />
//   <Route element={<ProtectedRoute />}>
//     <Route path="/" ... />
//   </Route>
