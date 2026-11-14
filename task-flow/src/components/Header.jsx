import { useEffect } from 'react';
import AppBar from '@mui/material/AppBar';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import Toolbar from '@mui/material/Toolbar';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import NotificationsNoneRoundedIcon from '@mui/icons-material/NotificationsNoneRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { useColorScheme } from '@mui/material/styles';
import { DRAWER_WIDTH, HEADER_HEIGHT } from '../theme.js';

const LIGHT_HEADER = '#F7F8FF';
const DARK_HEADER = '#111A2B';

const iconButtonSx = {
  width: { xs: 44, sm: 36 },
  height: { xs: 44, sm: 36 },
  flexShrink: 0,
  color: 'text.secondary',
};

function Header({ onMenuClick, drawerOpen = false }) {
  const { mode, systemMode, setMode } = useColorScheme();
  const isDark = (mode === 'system' ? systemMode : mode) === 'dark';
  const toggleLabel = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  // Keep the browser chrome color in sync with the active theme.
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', isDark ? DARK_HEADER : LIGHT_HEADER);
    }
  }, [isDark]);

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
        ml: { md: `${DRAWER_WIDTH}px` },
        bgcolor: 'custom.header',
        backgroundImage: 'none',
        color: 'text.primary',
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Toolbar
        disableGutters
        sx={{
          gap: { xs: 1, sm: 1.5 },
          minHeight: `${HEADER_HEIGHT}px !important`,
          px: { xs: 1.5, sm: 2 },
        }}
      >
        <IconButton
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          aria-expanded={drawerOpen}
          sx={{
            display: { xs: 'inline-flex', md: 'none' },
            width: 44,
            height: 44,
            ml: -1,
            color: 'text.secondary',
          }}
        >
          <MenuRoundedIcon sx={{ fontSize: 22 }} />
        </IconButton>

        <Box
          component="form"
          role="search"
          onSubmit={(event) => event.preventDefault()}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            height: 36,
            px: 1.25,
            flex: 1,
            minWidth: 0,
            maxWidth: { xs: 'none', sm: 320, lg: 340 },
            bgcolor: 'custom.searchBg',
            border: '1px solid',
            borderColor: 'custom.searchBorder',
            borderRadius: 1.5,
            transition: 'border-color 120ms ease',
            '&:focus-within': {
              borderColor: 'primary.main',
            },
          }}
        >
          <SearchRoundedIcon sx={{ fontSize: 18, color: 'text.secondary', flexShrink: 0 }} />
          <InputBase
            type="search"
            name="search"
            autoComplete="off"
            enterKeyHint="search"
            placeholder="Search issues, PRs, engineers… (Press / to focus)"
            slotProps={{
              input: { 'aria-label': 'Search issues, pull requests, and engineers' },
            }}
            sx={{
              flex: 1,
              minWidth: 0,
              fontSize: 13,
              color: 'text.primary',
              '& input::placeholder': { color: 'custom.placeholder', opacity: 1 },
            }}
          />
        </Box>

        <Box sx={{ flexGrow: 1 }} />

        <Box
          sx={{
            display: { xs: 'none', lg: 'flex' },
            alignItems: 'center',
            gap: 0.75,
            height: 26,
            px: 1,
            bgcolor: 'custom.statusBg',
            border: '1px solid',
            borderColor: 'custom.statusBorder',
            borderRadius: 1,
            flexShrink: 0,
          }}
        >
          <Box
            sx={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              bgcolor: 'custom.online',
              flexShrink: 0,
            }}
          />
          <Typography
            sx={{
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: '0.08em',
              lineHeight: 1,
              textTransform: 'uppercase',
              color: 'text.secondary',
              whiteSpace: 'nowrap',
            }}
          >
            US-East-1 Operational
          </Typography>
        </Box>

        <Tooltip title={toggleLabel}>
          <IconButton
            onClick={() => setMode(isDark ? 'light' : 'dark')}
            aria-label={toggleLabel}
            sx={iconButtonSx}
          >
            {isDark ? (
              <LightModeRoundedIcon sx={{ fontSize: 20 }} />
            ) : (
              <DarkModeRoundedIcon sx={{ fontSize: 20 }} />
            )}
          </IconButton>
        </Tooltip>

        <IconButton aria-label="Notifications" sx={iconButtonSx}>
          <NotificationsNoneRoundedIcon sx={{ fontSize: 20 }} />
        </IconButton>

        <IconButton aria-label="Open account menu" sx={{ ...iconButtonSx, p: 0 }}>
          <Avatar sx={{ width: 30, height: 30, bgcolor: 'custom.avatar', color: '#FFFFFF' }}>
            <PersonRoundedIcon sx={{ fontSize: 18 }} />
          </Avatar>
        </IconButton>
      </Toolbar>
    </AppBar>
  );
}

export default Header;
