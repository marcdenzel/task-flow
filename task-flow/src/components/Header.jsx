import { useState } from 'react';
import AppBar from '@mui/material/AppBar';
import Avatar from '@mui/material/Avatar';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Toolbar from '@mui/material/Toolbar';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useColorScheme } from '@mui/material/styles';
import MenuIcon from '@mui/icons-material/Menu';
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import { HEADER_HEIGHT } from '../theme.js';
import { formatRole } from '../utils/formatRole.js';

function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
}

function Header({
  title = 'Board',
  breadcrumbs,
  onMenuClick,
  drawerOpen = false,
  showSearch = true,
  onSearch,
  searchValue = '',
  searchPlaceholder = 'Search tasks…',
  status = { label: 'Operational', tone: 'success' },
  user = { name: 'Devin Vance', role: 'Admin', avatarUrl: '' },
  actions,
  loading = false,
  notificationCount = 0,
  onLogout
}) {
  const { colorScheme, setMode } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const isXs = useMediaQuery((theme) => theme.breakpoints.down('sm'));

  const [anchorEl, setAnchorEl] = useState(null);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const menuOpen = Boolean(anchorEl);

  const toggleTheme = () => setMode(isDark ? 'light' : 'dark');

  if (loading) {
    // Lightweight placeholder so callers can flip loading without importing skeleton.
    return (
      <AppBar
        position="sticky"
        elevation={0}
        sx={(theme) => ({
          height: HEADER_HEIGHT,
          mx: { xs: 2, sm: 3 },
          mt: { xs: 2, sm: 3 },
          width: 'auto',
          boxSizing: 'border-box',
          bgcolor: theme.vars.palette.custom.header,
          border: `1px solid ${theme.vars.palette.divider}`,
          borderRadius: 3,
          boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
          color: 'text.primary',
        })}
      />
    );
  }

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={(theme) => ({
        height: HEADER_HEIGHT,
        mx: { xs: 2, sm: 3 },
        mt: { xs: 2, sm: 3 },
        width: 'auto',
        boxSizing: 'border-box',
        bgcolor: theme.vars.palette.custom.header,
        color: theme.vars.palette.text.primary,
        border: `1px solid ${theme.vars.palette.divider}`,
        borderRadius: 3,
        boxShadow: `0 2px 12px ${theme.alpha(theme.vars.palette.text.primary, 0.06)}`,
        zIndex: theme.zIndex.appBar,
        backdropFilter: 'blur(8px)',
        top: { xs: 8, sm: 12 },
      })}
    >
      <Toolbar
        disableGutters
        sx={{
          height: '100%',
          px: { xs: 1.25, sm: 2, md: 2.5 },
          gap: 1,
          minHeight: 0,
          alignItems: 'center',
          pt: 1,
          pb: 2,
        }}
      >
        {/* Mobile menu */}
        <IconButton
          edge="start"
          onClick={onMenuClick}
          aria-label={drawerOpen ? 'Close navigation' : 'Open navigation'}
          sx={{
            display: { xs: 'inline-flex', md: 'none' },
            color: 'text.secondary',
            transition: (theme) => theme.transitions.create('transform', { duration: 150 }),
            transform: drawerOpen ? 'rotate(90deg)' : 'rotate(0deg)',
          }}
        >
          <MenuIcon />
        </IconButton>

        {/* Title / breadcrumbs */}
        <Stack spacing={0} sx={{ minWidth: 0, flex: { xs: 1, md: '0 0 auto' } }}>
          {breadcrumbs && breadcrumbs.length ? (
            <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 0.5, color: 'text.secondary', fontSize: 12 }}>
              {breadcrumbs.map((b, i) => (
                <Box
                  key={i}
                  component="span"
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.5,
                    '& a': { color: 'inherit', textDecoration: 'none', '&:hover': { color: 'primary.main' } },
                  }}
                >
                  {i > 0 && <Typography variant="caption" sx={{ opacity: 0.6 }}>›</Typography>}
                  {b}
                </Box>
              ))}
            </Box>
          ) : null}
          <Typography
            variant="h6"
            component="h1"
            noWrap
            sx={{
              fontWeight: 600,
              fontSize: { xs: 16, sm: 18 },
              lineHeight: 1.3,
              color: 'text.primary',
            }}
          >
            {title}
          </Typography>
        </Stack>

        {/* Search */}
        {showSearch && (
          <>
            {!isXs ? (
              <Box
                sx={(theme) => ({
                  display: { xs: 'none', sm: 'flex' },
                  alignItems: 'center',
                  gap: 1,
                  flex: { md: 1 },
                  maxWidth: { md: 420 },
                  ml: { md: 2 },
                  px: 1.5,
                  py: 0,
                  height: 36,
                  flexShrink: 0,
                  borderRadius: 2,
                  bgcolor: theme.vars.palette.custom.searchBg,
                  border: `1px solid ${theme.vars.palette.custom.searchBorder}`,
                  transition: theme.transitions.create(['border-color', 'box-shadow', 'background-color'], {
                    duration: 150,
                  }),
                  '&:focus-within': {
                    borderColor: theme.vars.palette.primary.main,
                    boxShadow: (theme) => `0 0 0 3px ${theme.alpha(theme.vars.palette.primary.main, 0.12)}`,
                  },
                })}
              >
                <SearchIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                <InputBase
                  value={searchValue}
                  placeholder={searchPlaceholder}
                  onChange={(e) => onSearch?.(e.target.value)}
                  sx={{
                    flex: 1,
                    fontSize: 13,
                    color: 'text.primary',
                    '& input::placeholder': { color: 'custom.placeholder', opacity: 1 },
                  }}
                  slotProps={{ input: { 'aria-label': 'Search' } }}
                />
                <Typography
                  variant="caption"
                  sx={{
                    display: { xs: 'none', lg: 'inline' },
                    px: 0.75,
                    py: 0.25,
                    borderRadius: 1,
                    bgcolor: (theme) => theme.alpha(theme.vars.palette.text.primary, 0.06),
                    color: 'text.secondary',
                    fontSize: 10,
                    fontWeight: 600,
                  }}
                >
                  ⌘K
                </Typography>
              </Box>
            ) : (
              <IconButton
                onClick={() => setMobileSearchOpen((v) => !v)}
                aria-label="Toggle search"
                sx={{ color: 'text.secondary' }}
              >
                <SearchIcon />
              </IconButton>
            )}
          </>
        )}

        <Box sx={{ flex: 1, display: { xs: 'none', md: 'block' } }} />

        {/* Status chip */}
        <Chip
          size="small"
          label={status.label}
          icon={
            <Box
              component="span"
              sx={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                bgcolor: 'success.main',
                boxShadow: (theme) => `0 0 0 2px ${theme.alpha(theme.vars.palette.success.main, 0.2)}`,
                ml: 0.5,
              }}
            />
          }
          sx={{
            display: { xs: 'none', md: 'inline-flex' },
            height: 32,
            fontSize: 11,
            fontWeight: 600,
            bgcolor: (theme) => theme.vars.palette.custom.statusBg,
            border: (theme) => `1px solid ${theme.vars.palette.custom.statusBorder}`,
            color: 'text.secondary',
            '& .MuiChip-icon': { ml: 0.5 },
          }}
        />

        {/* Theme toggle */}
        <Tooltip title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
          <IconButton
            onClick={toggleTheme}
            aria-label="Toggle color scheme"
            sx={{
              color: 'text.secondary',
              transition: (theme) => theme.transitions.create(['color', 'background-color'], { duration: 150 }),
              '&:hover': { color: 'primary.main', bgcolor: (theme) => theme.alpha(theme.vars.palette.primary.main, 0.08) },
            }}
          >
            {isDark ? <LightModeOutlinedIcon fontSize="small" /> : <DarkModeOutlinedIcon fontSize="small" />}
          </IconButton>
        </Tooltip>

        {/* Notifications */}
        <Tooltip title="Notifications">
          <IconButton
            aria-label="Notifications"
            sx={{
              color: 'text.secondary',
              '&:hover': { color: 'primary.main', bgcolor: (theme) => theme.alpha(theme.vars.palette.primary.main, 0.08) },
            }}
          >
            <Badge
              badgeContent={notificationCount}
              color="error"
              max={9}
              sx={{ '& .MuiBadge-badge': { fontSize: 9, minWidth: 14, height: 14 } }}
            >
              <NotificationsNoneIcon fontSize="small" />
            </Badge>
          </IconButton>
        </Tooltip>

        {/* User menu */}
        {actions}
        <Tooltip title="Account">
          <IconButton
            onClick={(e) => setAnchorEl(e.currentTarget)}
            aria-label="Account menu"
            aria-controls={menuOpen ? 'header-account-menu' : undefined}
            aria-haspopup="true"
            aria-expanded={menuOpen ? 'true' : undefined}
            sx={{ p: 0.5 }}
          >
            <Avatar
              src={user.avatarUrl || undefined}
              alt={user.name}
              sx={(theme) => ({
                width: 30,
                height: 30,
                fontSize: 12,
                fontWeight: 600,
                bgcolor: theme.vars.palette.custom.avatar,
                color: '#FFFFFF',
              })}
            >
              {user.avatarUrl ? null : initials(user.name)}
            </Avatar>
          </IconButton>
        </Tooltip>
        <Menu
          id="header-account-menu"
          anchorEl={anchorEl}
          open={menuOpen}
          onClose={() => setAnchorEl(null)}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          slotProps={{
            paper: {
              elevation: 3,
              sx: { mt: 1, minWidth: 180, borderRadius: 2 },
            },
          }}
        >
          <Box sx={{ px: 2, py: 1.25 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
              {user.name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {formatRole(user.role)}
            </Typography>
          </Box>
          <Divider />
          <MenuItem
            onClick={() => {
              setAnchorEl(null);
              onLogout?.();
            }}
            dense
            sx={{ color: 'error.main' }}
          >
            <LogoutIcon fontSize="small" sx={{ mr: 1.25 }} />
            Sign out
          </MenuItem>
        </Menu>

        {/* Mobile search expand */}
        {isXs && mobileSearchOpen && showSearch && (
          <Box
            sx={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: HEADER_HEIGHT,
              px: 1.5,
              py: 1,
              bgcolor: (theme) => theme.vars.palette.custom.header,
              borderBottom: (theme) => `1px solid ${theme.vars.palette.divider}`,
            }}
          >
            <Box
              sx={(theme) => ({
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                px: 1.5,
                py: 0.5,
                borderRadius: 2,
                bgcolor: theme.vars.palette.custom.searchBg,
                border: `1px solid ${theme.vars.palette.custom.searchBorder}`,
              })}
            >
              <SearchIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
              <InputBase
                autoFocus
                value={searchValue}
                placeholder={searchPlaceholder}
                onChange={(e) => onSearch?.(e.target.value)}
                sx={{ flex: 1, fontSize: 13 }}
                slotProps={{ input: { 'aria-label': 'Search' } }}
              />
            </Box>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
}

export default Header;
