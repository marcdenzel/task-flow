import { useState } from 'react';
import { NavLink } from 'react-router';


import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import Badge from '@mui/material/Badge';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import CloseIcon from '@mui/icons-material/Close';
import CircleIcon from '@mui/icons-material/Circle';
import { DRAWER_WIDTH } from '../theme.js';
import SidePanelSkeleton from './skeletons/SidePanelSkeleton.jsx';
import {
  DEFAULT_NAV_ITEMS,
  DEFAULT_TEAMS,
  DEFAULT_ENGINEERS,
  DEFAULT_USER,
  DEFAULT_FOOTER_ITEMS,
} from './navigation/navConfig.js';

// 
import  { useAuth } from "../auth/AuthContext.jsx";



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
  teams = DEFAULT_TEAMS,
  onlineEngineers = DEFAULT_ENGINEERS,
  activePath, // eslint-disable-line no-unused-vars
  onNavigate,
  user = DEFAULT_USER,
  version = 'v1.4',
  footerItems = DEFAULT_FOOTER_ITEMS,
  loading = false,
  drawerWidth = DRAWER_WIDTH,
}) {
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down('md'));
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const { user: currentUser } = useAuth();
  const controlled = open !== undefined;
  const mobileOpen = controlled ? Boolean(open) : uncontrolledOpen;

 
  const handleClose = () => {
    if (controlled) {
      if (typeof onClose === 'function') onClose();
    } else {
      setUncontrolledOpen(false);
    }
  };
  
  const visibleNav = navItems.filter(
    (item) => !item.roles || item.roles.includes(currentUser?.role),
  );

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
          {teams.map((team) => (
            <ListItem key={team.id} disablePadding sx={{ mb: 0.25 }}>
              <ListItemButton
                sx={(theme) => ({
                  borderRadius: 2,
                  py: 0.6,
                  px: 1.25,
                  color: theme.vars.palette.custom.nameText,
                  transition: theme.transitions.create(['background-color', 'transform'], { duration: 150 }),
                  '&:hover': { bgcolor: theme.vars.palette.custom.hover, transform: 'translateX(2px)' },
                })}
              >
                <ListItemIcon sx={{ minWidth: 24 }}>
                  <Box
                    sx={(theme) => ({
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      bgcolor: theme.vars.palette.custom[team.colorToken] || theme.vars.palette.primary.main,
                    })}
                  />
                </ListItemIcon>
                <ListItemText
                  primary={team.name}
                  slotProps={{ primary: { variant: 'body2', sx: { whiteSpace: 'nowrap' } } }}
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>

        <SectionLabel>Online Engineers</SectionLabel>
        <List dense disablePadding>
          {onlineEngineers.map((eng) => {
            const isOnline = eng.status === 'online';
            return (
              <ListItem key={eng.id} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  sx={(theme) => ({
                    borderRadius: 2,
                    py: 0.6,
                    px: 1.25,
                    color: theme.vars.palette.custom.nameText,
                    transition: theme.transitions.create(['background-color', 'transform'], { duration: 150 }),
                    '&:hover': { bgcolor: theme.vars.palette.custom.hover, transform: 'translateX(2px)' },
                  })}
                >
                  <ListItemAvatar sx={{ minWidth: 36 }}>
                    <Badge
                      overlap="circular"
                      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                      variant="dot"
                      sx={{
                        '& .MuiBadge-badge': {
                          bgcolor: isOnline
                            ? (theme) => theme.vars.palette.custom.online
                            : (theme) => theme.vars.palette.text.disabled,
                          boxShadow: (theme) => `0 0 0 2px ${theme.vars.palette.custom.sidebar}`,
                          width: 8,
                          height: 8,
                          minWidth: 8,
                          borderRadius: '50%',
                        },
                      }}
                    >
                      <Avatar
                        sx={(theme) => ({
                          width: 28,
                          height: 28,
                          fontSize: 11,
                          fontWeight: 600,
                          bgcolor: theme.vars.palette.custom.avatarSoft,
                          color: theme.vars.palette.custom.avatarSoftText,
                        })}
                      >
                        {eng.initials || initials(eng.name)}
                      </Avatar>
                    </Badge>
                  </ListItemAvatar>
                  <ListItemText
                    primary={eng.name}
                    secondary={eng.role}
                    slotProps={{ primary: { variant: 'body2', fontWeight: 500, sx: { whiteSpace: 'nowrap' } }, secondary: { variant: 'caption', sx: { whiteSpace: 'nowrap' } } }}
                  />
                  {isOnline && (
                    <Tooltip title="Online">
                      <CircleIcon sx={{ fontSize: 8, color: (theme) => theme.vars.palette.custom.online, ml: 0.5 }} />
                    </Tooltip>
                  )}
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      <Divider sx={{ borderColor: (theme) => theme.vars.palette.divider }} />

      {/* Footer */}
      <Box sx={{ px: 1.25, py: 1.25 }}>
        <List dense disablePadding>
          {footerItems.map((item) => {
            const Icon = item.icon;
            return (
              <ListItem key={item.id} disablePadding sx={{ mb: 0.25 }}>
                <ListItemButton
                  component={NavLink}
                  to={item.path}
                  onClick={() => {
                    onNavigate?.(item);
                    if (isMobile) handleClose();
                  }}
                  sx={(theme) => ({
                    borderRadius: 2,
                    py: 0.6,
                    px: 1.25,
                    color: theme.vars.palette.custom.nameText,
                    transition: theme.transitions.create(['background-color', 'transform'], { duration: 150 }),
                    '&:hover': { bgcolor: theme.vars.palette.custom.hover, transform: 'translateX(2px)' },
                  })}
                >
                  {Icon ? (
                    <ListItemIcon sx={{ minWidth: 32, color: 'inherit' }}>
                      <Icon fontSize="small" />
                    </ListItemIcon>
                  ) : null}
                  <ListItemText primary={item.label} slotProps={{ primary: { variant: 'body2' } }} />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>

        {/* User card */}
        <Box
          sx={(theme) => ({
            mt: 1,
            p: 1.25,
            borderRadius: 2,
            bgcolor: theme.vars.palette.custom.userCard,
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            transition: theme.transitions.create(['background-color'], { duration: 150 }),
            '&:hover': { bgcolor: theme.vars.palette.custom.hover },
          })}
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
            {user.initials || initials(user.name)}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.2, color: 'text.primary' }} noWrap>
              {user.name}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap>
              {user.role}
            </Typography>
          </Box>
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
