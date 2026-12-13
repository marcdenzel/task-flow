import { useState, useMemo } from 'react';
import { NavLink } from 'react-router';


import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import CloseIcon from '@mui/icons-material/Close';
import LogoutIcon from '@mui/icons-material/Logout';
import { DRAWER_WIDTH } from '../theme.js';
import SidePanelSkeleton from './skeletons/SidePanelSkeleton.jsx';
import {
  DEFAULT_NAV_ITEMS,
  DEFAULT_USER,
} from './navigation/navConfig.js';

// 
import  { useAuth } from "../auth/AuthContext.jsx";
import { useTeams } from "../context/TeamsContext.jsx";
import { formatRole } from "../utils/formatRole.js";
import { effectivePrivileges } from "../utils/privileges.js";
import TeamDetailsDialog from "../components/teamComponent/TeamDetailsDialog.jsx";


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
  version = 'v1.4',
  loading = false,
  drawerWidth = DRAWER_WIDTH,
}) {
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down('md'));
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const { user: currentUser, logout } = useAuth();
  const controlled = open !== undefined;
  const mobileOpen = controlled ? Boolean(open) : uncontrolledOpen;

  const { teams: apiTeams, loading: teamsLoading } = useTeams();
  const [selectedTeamId, setSelectedTeamId] = useState(null);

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

  // Sidebar profile menu state
  const [profileAnchorEl, setProfileAnchorEl] = useState(null);
  const profileMenuOpen = Boolean(profileAnchorEl);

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
          sx={(theme) => ({
            width: 34,
            height: 34,
            borderRadius: 1.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: 13,
            color: '#FFFFFF',
            background: `linear-gradient(135deg, ${theme.vars.palette.primary.main}, ${theme.vars.palette.primary.dark || theme.vars.palette.primary.main})`,
            boxShadow: `0 4px 10px ${theme.alpha(theme.vars.palette.primary.main, 0.25)}`,
            flexShrink: 0,
          })}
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
          <Chip
            label={version}
            size="small"
            sx={{
              mt: 0.5,
              height: 16,
              fontSize: 10,
              fontWeight: 600,
              bgcolor: (theme) => theme.vars.palette.custom.versionBg,
              color: (theme) => theme.vars.palette.custom.versionText,
              '& .MuiChip-label': { px: 0.75 },
            }}
          />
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
                    borderRadius: 2,
                    py: 0.85,
                    px: 1.25,
                    color: theme.vars.palette.custom.nameText,
                    transition: theme.transitions.create(['background-color', 'color', 'transform'], {
                      duration: 150,
                    }),
                    position: 'relative',
                    '&:hover': {
                      bgcolor: theme.vars.palette.custom.hover,
                      color: theme.vars.palette.text.primary,
                      transform: 'translateX(2px)',
                    },
                    '&.active': {
                      bgcolor: theme.vars.palette.custom.activeBg,
                      color: theme.vars.palette.custom.activeText,
                      fontWeight: 600,
                      '& .MuiListItemIcon-root': { color: theme.vars.palette.custom.activeText },
                    },
                    '&.active::before': {
                      content: '""',
                      position: 'absolute',
                      left: 0,
                      top: 8,
                      bottom: 8,
                      width: 3,
                      borderRadius: 2,
                      bgcolor: theme.vars.palette.primary.main,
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
              Loading teams…
            </Typography>
          ) : sortedTeams.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ py: 1, px: 1 }}>
              No teams yet.
            </Typography>
          ) : (
            sortedTeams.map((team) => {
              const isAvailable = team.isAvailable !== false;
              return (
                <ListItem key={team._id || team.id} disablePadding sx={{ mb: 0.25 }}>
                  <ListItemButton
                    sx={(theme) => ({
                      borderRadius: 2,
                      py: 0.6,
                      px: 1.25,
                      color: theme.vars.palette.custom.nameText,
                      transition: theme.transitions.create(['background-color', 'transform'], { duration: 150 }),
                      '&:hover': { bgcolor: theme.vars.palette.custom.hover, transform: 'translateX(2px)' },
                    })}
                    onClick={() => {
                      setSelectedTeamId(team._id || team.id);
                      if (isMobile) handleClose();
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 24 }}>
                      <Box
                        sx={(theme) => ({
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          bgcolor: isAvailable
                            ? theme.vars.palette.custom.online
                            : theme.vars.palette.text.disabled,
                        })}
                      />
                    </ListItemIcon>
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

      {/* User card with profile menu */}
      <Box
        sx={(theme) => ({
          mt: 1,
          p: 1.25,
          borderRadius: 2,
          bgcolor: theme.vars.palette.custom.userCard,
          display: 'flex',
          alignItems: 'center',
          gap: 1.25,
          cursor: 'pointer',
          transition: theme.transitions.create(['background-color'], { duration: 150 }),
          '&:hover': { bgcolor: theme.vars.palette.custom.hover },
        })}
        onClick={(event) => setProfileAnchorEl(event.currentTarget)}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'Enter') setProfileAnchorEl(event.currentTarget);
        }}
      >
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

      <Menu
        anchorEl={profileAnchorEl}
        open={profileMenuOpen}
        onClose={() => setProfileAnchorEl(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{
          paper: { sx: { minWidth: 200, mb: 1, borderRadius: 2 } },
        }}
      >
        <Box sx={{ px: 2, py: 1.25 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
            {displayName}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {formatRole(displayRole)}
          </Typography>
        </Box>
        <Divider />
        <MenuItem
          onClick={() => {
            setProfileAnchorEl(null);
            handleClose();
            logout();
          }}
          dense
          sx={{ color: 'error.main' }}
        >
          <LogoutIcon fontSize="small" sx={{ mr: 1.25 }} />
          Sign out
        </MenuItem>
      </Menu>
    </Box>
  );

  const selectedTeam =
    sortedTeams.find(
      (team) => String(team._id || team.id) === String(selectedTeamId),
    ) || null;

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

      {selectedTeam && (
        <TeamDetailsDialog
          open
          team={selectedTeam}
          onClose={() => setSelectedTeamId(null)}
        />
      )}
    </Drawer>
  );
}

export default SidePanel;
export { SidePanel };
