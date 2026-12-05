import { useState } from 'react';
import { useAuth } from "../auth/AuthContext.js";
import { useLocation } from 'react-router';
import Box from '@mui/material/Box';
import { DRAWER_WIDTH } from '../theme.js';
import Header from './Header.jsx';
import SidePanel from './sidePanel.jsx';
import PageTransition from './transitions/PageTransition.jsx';

function titleForPath(pathname) {
  if (pathname.startsWith('/my-tasks')) return 'My Tasks';
  if (pathname.startsWith('/team')) return 'Team';
  if (pathname.startsWith('/settings')) return 'Settings';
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
          username: user?.username || 'User',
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
          ml: { md: `${DRAWER_WIDTH}px` },
        }}
      >
        <Header
          title={titleForPath(location.pathname)}
          onMenuClick={() => setMobileOpen((v) => !v)}
          drawerOpen={mobileOpen}
          user={{
            username: user?.username || 'User',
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
          <PageTransition>{children}</PageTransition>
        </Box>
      </Box>
    </Box>
  );
}

export default AppLayout;
