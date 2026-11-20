import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useColorScheme } from '@mui/material/styles';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';

const AUTH_FONT = '"Plus Jakarta Sans", "Roboto", "Segoe UI", system-ui, sans-serif';

function BrandMark({ size = 34 }) {
  return (
    <Box
      aria-hidden="true"
      sx={(theme) => ({
        width: size,
        height: size,
        borderRadius: 2,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        fontWeight: 700,
        fontSize: Math.round(size * 0.38),
        color: '#FFFFFF',
        bgcolor: theme.vars.palette.primary.main,
        boxShadow: `0 2px 6px ${theme.alpha(theme.vars.palette.primary.main, 0.35)}`,
      })}
    >
      TF
    </Box>
  );
}

function AuthLayout({ children }) {
  const { setMode, mode } = useColorScheme();
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down('md'));
  const isDark = mode === 'dark';

  const toggleTheme = () => setMode(isDark ? 'light' : 'dark');

  return (
    <Box
      className="auth-scope"
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.default',
        color: 'text.primary',
        fontFamily: AUTH_FONT,
        '& *': { fontFamily: AUTH_FONT },
        transition: 'background-color 0.2s ease, color 0.2s ease',
      }}
    >
      <Toolbar
        disableGutters
        sx={{
          px: { xs: 2, sm: 3 },
          py: { xs: 1.5, sm: 2 },
          bgcolor: 'background.paper',
          borderBottom: `1px solid`,
          borderColor: 'divider',
          color: 'text.primary',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1 }}>
          <BrandMark size={30} />
          <Typography
            variant="h6"
            component="span"
            sx={{ fontWeight: 700, fontSize: 17, letterSpacing: 0.2, whiteSpace: 'nowrap' }}
          >
            Task Flow
          </Typography>
        </Box>
        <Tooltip title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
          <IconButton
            size="small"
            onClick={toggleTheme}
            aria-label="Toggle color scheme"
            sx={(theme) => ({
              color: 'text.primary',
              bgcolor: (theme) => theme.alpha(theme.vars.palette.text.primary, 0.08),
              '&:hover': {
                bgcolor: theme.alpha(theme.vars.palette.primary.main, 0.12),
                color: theme.vars.palette.primary.main,
              },
            })}
          >
            {isDark ? <LightModeOutlinedIcon fontSize="small" /> : <DarkModeOutlinedIcon fontSize="small" />}
          </IconButton>
        </Tooltip>
      </Toolbar>

      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: { xs: 2, sm: 3 },
        }}
      >
        <Box
          sx={{
            width: '100%',
            maxWidth: 420,
            p: { xs: 2, sm: 4 },
            borderRadius: 3,
            bgcolor: 'background.paper',
            border: `1px solid`,
            borderColor: 'divider',
            boxShadow: (theme) => `0 4px 20px ${theme.alpha(theme.vars.palette.text.primary, 0.06)}`,
          }}
        >
          {isMobile && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
              <BrandMark size={28} />
              <Typography sx={{ fontWeight: 700, fontSize: 16 }}>Task Flow</Typography>
            </Box>
          )}
          {children}
        </Box>
      </Box>
    </Box>
  );
}

export default AuthLayout;


