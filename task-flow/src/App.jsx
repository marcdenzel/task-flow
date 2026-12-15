import { Routes, Route, Navigate } from 'react-router';
import { TaskSearchProvider } from './context/TaskSearchContext.jsx';

import AppLayout from './components/AppLayout.jsx';
import Board from './components/Board.jsx';
import MyTask from './components/MyTask.jsx';
import Login from './auth/Login.jsx';
import Register from './auth/Register.jsx';
import ProtectedRoute from './auth/ProtectedRoute.jsx';
import AdminUsers from './components/AdminComponent/AdminUsers.jsx';
import Teams from './components/teamComponent/Teams.jsx';
import TeamDetailsPage from './components/teamComponent/TeamDetailsPage.jsx';
import AuditLog from './components/AuditLog.jsx';
import Privileges from './components/Privileges.jsx';

function App() {
  return (
    <TaskSearchProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route
          path="/"
          element={
            <ProtectedRoute
              roles={['admin', 'supervisor', 'team_leader']}
              privileges={['viewAllBoards']}
              redirectTo="/my-tasks"
            >
              <AppLayout>
                <Board />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route path="/my-tasks" element={<AppLayout><MyTask /></AppLayout>} />
        <Route path="/team" element={<AppLayout><Teams /></AppLayout>} />
        <Route
          path="/team/:teamId"
          element={<AppLayout><TeamDetailsPage /></AppLayout>}
        />

        <Route
          element={<ProtectedRoute roles={['admin']} privileges={['createUsers']} />}>
          <Route
            path="/admin/users"
            element={<AppLayout><AdminUsers /></AppLayout>}
          />
        </Route>

        <Route element={<ProtectedRoute roles={['admin']} />}>
          <Route
            path="/admin/audit-logs"
            element={<AppLayout><AuditLog /></AppLayout>}
          />
        </Route>

        <Route element={<ProtectedRoute roles={['admin']} />}>
          <Route
            path="/admin/privileges"
            element={<AppLayout><Privileges /></AppLayout>}
          />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </TaskSearchProvider>
  );
}

export default App;
