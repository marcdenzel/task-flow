import { Routes, Route, Navigate } from 'react-router';

import AppLayout from './components/AppLayout.jsx';
import Board from './components/Board.jsx';
import MyTask from './components/MyTask.jsx';
import ProtectedRoute from './auth/ProtectedRoute.jsx';
import Login from './auth/Login.jsx';
import Register from './auth/Register.jsx';

function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Authenticated */}
      <Route element={<ProtectedRoute />}>
        <Route
          path="/"
          element={
            <AppLayout>
              <Board />
            </AppLayout>
          }
        />
        <Route
          path="/my-tasks"
          element={
            <AppLayout>
              <MyTask />
            </AppLayout>
          }
        />
        <Route
          path="/team"
          element={
            <AppLayout>
              <Board />
            </AppLayout>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;

// TODO: wire your token storage/context — pass `onAuthenticated` to
// <Login /> / <Register /> above, e.g.
//   <Login onAuthenticated={(data, remember) => { /* persist token, set user */ }} />
