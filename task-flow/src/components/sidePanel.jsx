import { useState, useMemo } from 'react';
import { NavLink, Link as ReactRouterLink } from 'react-router';


import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import CloseIcon from '@mui/icons-material/Close';
import { DRAWER_WIDTH } from '../theme.js';
import SidePanelSkeleton from './skeletons/SidePanelSkeleton.jsx';
import {
  DEFAULT_NAV_ITEMS,
  DEFAULT_USER,
} from './navigation/navConfig.js';

import { useAuth } from "../auth/AuthContext.jsx";
import { useTeams } from "../context/TeamsContext.jsx";
import { formatRole } from "../utils/formatRole.js";
import { effectivePrivileges } from "../utils/privileges.js";


function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
}

function SectionLabel({ children }) {
  return (
    <Typography
      variant="overline"
      component="span"
      sx={{
        display: 'block',
        mt: 2,
        mb: 0.75,
        px: 1,
        fontWeight: 700,
        letterSpacing: '0.1em',
        color: 'text.secondary',
        lineHeight: 1,
      }}
    >
      {children}
    </Typography>
  );
}

function SidePanel({
  open,
  onClose,
  navItems = DEFAULT_NAV_ITEMS,
  activePath, // eslint-disable-line no-unused-vars
  onNavigate,
  user = DEFAULT_USER,
  loading = false,
  drawerWidth = DRAWER_WIDTH,
}) {
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down('md'));
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const { user: currentUser } = useAuth();
  const controlled = open !== undefined;
  const mobileOpen = controlled ? Boolean(open) : uncontrolledOpen;

  const { teams: apiTeams, loading: teamsLoading } = useTeams();

  const sortedTeams = useMemo(
    () =>
      [...apiTeams].sort((a, b) =>
        (a.name || '').localeCompare(b.name || '', undefined, {
          sensitivity: 'base',
        }),
      ),
    [apiTeams],
  );

  const handleClose = () => {
    if (controlled) {
      if (typeof onClose === 'function') onClose();
    } else {
      setUncontrolledOpen(false);
    }
  };

  const granted = effectivePrivileges(currentUser);

  const visibleNav = navItems.filter((item) => {
    const hasRoles = Boolean(item.roles?.length);
    const hasPrivileges = Boolean(item.privileges?.length);

    if (!hasRoles && !hasPrivileges) return true;

    const roleOk = hasRoles && item.roles.includes(currentUser?.role);
    const privilegeOk =
      hasPrivileges && item.privileges.some((p) => Boolean(granted[p]));

    return roleOk || privilegeOk;
  });

  const displayName = currentUser?.username || user?.name || 'User';
  const displayRole = currentUser?.role || user?.role || '';

  if (loading) {
    return isMobile ? null : <SidePanelSkeleton />;
  }

  const drawerContent = (
    <Box
      sx={{
        width: drawerWidth,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: (theme) => theme.vars.palette.custom.sidebar,
        color: 'text.primary',
      }}
    >
      {/* Brand */}
      <Box
        sx={{
          px: 2,
          py: 1.5,
          display: 'flex',
          alignItems: 'center',
          gap: 1.25,
          minHeight: 56,
        }}
      >
        <Box
          sx={{
            width: 34,
            height: 34,
            borderRadius: 1.25,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: 13,
            color: '#FFFFFF',
            bgcolor: 'primary.main',
            flexShrink: 0,
          }}
        >
          TF
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="h6"
            component="h2"
            sx={{ fontWeight: 700, fontSize: 15, lineHeight: 1.1, color: 'text.primary' }}
          >
            Task Flow
          </Typography>
        </Box>
        {isMobile && (
          <IconButton
            onClick={handleClose}
            aria-label="Close navigation"
            size="small"
            sx={{ color: 'text.secondary' }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        )}
      </Box>

      <Divider sx={{ borderColor: (theme) => theme.vars.palette.divider }} />

      {/* Scrollable middle */}
      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          px: 1.25,
          py: 1.5,
          scrollbarWidth: 'thin',
          '&::-webkit-scrollbar': { width: 6 },
          '&::-webkit-scrollbar-thumb': {
            bgcolor: (theme) => theme.alpha(theme.vars.palette.text.primary, 0.18),
            borderRadius: 3,
          },
        }}
      >
        <List dense disablePadding sx={{ py: 0 }}>
          {visibleNav.map((item) => {
            const Icon = item.icon;
            return (
              <ListItem key={item.id} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  component={NavLink}
                  to={item.path}
                  end={item.path === '/'}
                  onClick={() => {
                    onNavigate?.(item);
                    if (isMobile) handleClose();
                  }}
                  sx={(theme) => ({
                    borderRadius: 1.25,
                    py: 0.85,
                    px: 1.25,
                    color: theme.vars.palette.custom.nameText,
                    transition: theme.transitions.create(['background-color', 'color'], { duration: 150 }),
                    '&:hover': {
                      bgcolor: theme.vars.palette.custom.hover,
                      color: theme.vars.palette.text.primary,
                    },
                    '&.active': {
                      bgcolor: theme.vars.palette.custom.activeBg,
                      color: theme.vars.palette.custom.activeText,
                      fontWeight: 600,
                      '& .MuiListItemIcon-root': { color: theme.vars.palette.custom.activeText },
                    },
                  })}
                >
                  {Icon ? (
                    <ListItemIcon
                      sx={{
                        minWidth: 32,
                        color: 'inherit',
                        '& svg': { fontSize: 20 },
                      }}
                    >
                      <Icon fontSize="small" />
                    </ListItemIcon>
                  ) : null}
                  <ListItemText
                    primary={item.label}
                    slotProps={{ primary: { variant: 'body2', fontWeight: 'inherit', sx: { whiteSpace: 'nowrap' } } }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>

        <SectionLabel>Teams</SectionLabel>
        <List dense disablePadding>
          {teamsLoading ? (
            <Typography variant="body2" color="text.secondary" sx={{ py: 1, px: 1 }}>
              Loading departments…
            </Typography>
          ) : sortedTeams.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ py: 1, px: 1 }}>
              No departments yet.
            </Typography>
          ) : (
            sortedTeams.map((team) => {
              return (
                <ListItem key={team._id || team.id} disablePadding sx={{ mb: 0.25 }}>
                  <ListItemButton
                    component={ReactRouterLink}
                    to={`/team/${team._id || team.id}`}
                    sx={(theme) => ({
                      borderRadius: 1.25,
                      py: 0.6,
                      pl: 1.25,
                      pr: 1.25,
                      color: theme.vars.palette.custom.nameText,
                      transition: theme.transitions.create('background-color', { duration: 150 }),
                      '&:hover': { bgcolor: theme.vars.palette.custom.hover },
                      textDecoration: 'none',
                    })}
                    onClick={() => {
                      if (isMobile) handleClose();
                    }}
                  >
                    <ListItemText
                      primary={team.name}
                      secondary={team.department || 'Unassigned'}
                      slotProps={{
                        primary: { variant: 'body2', sx: { whiteSpace: 'nowrap' } },
                        secondary: { variant: 'caption', sx: { whiteSpace: 'nowrap' } },
                      }}
                    />
                  </ListItemButton>
                </ListItem>
              );
            })
          )}
        </List>
      </Box>

      <Divider sx={{ borderColor: (theme) => theme.vars.palette.divider }} />

      {/* User card (static) */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, p: 1.5 }}>
        <Avatar
          sx={(theme) => ({
            width: 32,
            height: 32,
            fontSize: 12,
            fontWeight: 600,
            bgcolor: theme.vars.palette.custom.avatar,
            color: '#FFFFFF',
          })}
        >
          {initials(displayName)}
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.2, color: 'text.primary' }} noWrap>
            {displayName}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap>
            {formatRole(displayRole)}
          </Typography>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Drawer
      variant={isMobile ? 'temporary' : 'permanent'}
      open={isMobile ? mobileOpen : true}
      onClose={handleClose}
      ModalProps={{ keepMounted: true }}
      slotProps={{ paper: {
        elevation: 0,
        sx: {
          width: drawerWidth,
          boxSizing: 'border-box',
          borderRight: (theme) => `1px solid ${theme.vars.palette.divider}`,
          bgcolor: (theme) => theme.vars.palette.custom.sidebar,
        },
      }}}
      sx={{
        width: { md: drawerWidth },
        flexShrink: { md: 0 },
      }}
    >
      {drawerContent}
    </Drawer>
  );
}

export default SidePanel;
export { SidePanel };
