import { useState } from 'react';
import { useAuth } from "../auth/AuthContext.jsx";
import { useLocation } from 'react-router';
import Box from '@mui/material/Box';
import Header from './Header.jsx';
import SidePanel from './sidePanel.jsx';
import PageTransition from './transitions/PageTransition.jsx';
import ErrorBoundary from './ErrorBoundary.jsx';

function titleForPath(pathname) {
  if (pathname.startsWith('/my-tasks')) return 'My Tasks';
  if (pathname.startsWith('/team')) return 'Teams';
  if (pathname.startsWith('/admin/users')) return 'Users';
  if (pathname.startsWith('/admin/audit-logs')) return 'Audit Log';
  if (pathname.startsWith('/admin/privileges')) return 'Privileges';
  return 'Board';
}

function AppLayout({ children }) {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user,  logout } = useAuth();

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <SidePanel open={mobileOpen} onClose={() => setMobileOpen(false)} 
        
        user={{
          name: user?.username || 'User',
          role: user?.role || ''
        }}
        />

      <Box

        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Header
          title={titleForPath(location.pathname)}
          onMenuClick={() => setMobileOpen((v) => !v)}
          drawerOpen={mobileOpen}
          user={{
            name: user?.username || 'User',
            role: user?.role || '',
            avatarUrl: '',

          }}
          onLogout={logout}
        />
        <Box
          sx={{
            flex: 1,
            px: { xs: 2, sm: 3 },
            py: { xs: 2, sm: 3 },
            overflow: 'auto',
          }}
        >
          <ErrorBoundary>
            <PageTransition>{children}</PageTransition>
          </ErrorBoundary>
        </Box>
      </Box>
    </Box>
  );
}

export default AppLayout;
