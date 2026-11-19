import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';

// Auth pages use Plus Jakarta Sans. MUI variant classes (e.g. .MuiTypography-h5)
// set font-family explicitly, so inheritance alone is not enough — the override
// has to cover the whole auth subtree.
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
        background: `linear-gradient(135deg, ${theme.vars.palette.primary.main}, ${theme.vars.palette.custom.main})`,
        boxShadow: '0 4px 10px rgba(0,0,0,0.18)',
      })}
    >
      TF
    </Box>
  );
}

function AuthLayout({ children }) {
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down('md'));

  return (
    <Box
      className="auth-scope"
      sx={{
        minHeight: '100vh',
        display: 'flex',
        bgcolor: 'background.default',
        fontFamily: AUTH_FONT,
        '& *': { fontFamily: AUTH_FONT },
      }}
    >
      {!isMobile && (
        <Box
          sx={(theme) => ({
            width: '44%',
            maxWidth: 560,
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            p: { sm: 5, lg: 7 },
            color: '#FFFFFF',
            position: 'relative',
            overflow: 'hidden',
            background: `linear-gradient(155deg, ${theme.vars.palette.primary.main} 0%, ${theme.vars.palette.custom.main} 100%)`,
          })}
        >
          {/* Decorative soft blobs (static — no animation to disable) */}
          <Box
            aria-hidden="true"
            sx={{
              position: 'absolute',
              width: 320,
              height: 320,
              borderRadius: '50%',
              bgcolor: 'rgba(255,255,255,0.14)',
              filter: 'blur(70px)',
              top: -90,
              right: -70,
            }}
          />
          <Box
            aria-hidden="true"
            sx={{
              position: 'absolute',
              width: 260,
              height: 260,
              borderRadius: '50%',
              bgcolor: 'rgba(255,255,255,0.10)',
              filter: 'blur(80px)',
              bottom: -80,
              left: -60,
            }}
          />

          <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <BrandMark size={38} />
            <Typography sx={{ fontWeight: 700, fontSize: 17, letterSpacing: 0.2 }}>
              Task Flow
            </Typography>
          </Box>

          <Box sx={{ position: 'relative' }}>
            <Typography
              variant="h4"
              component="h2"
              sx={{ fontWeight: 700, fontSize: { sm: 30, lg: 36 }, lineHeight: 1.2, maxWidth: 420 }}
            >
              Plan the work that matters.
            </Typography>
            <Typography variant="body1" sx={{ mt: 2, color: 'rgba(255,255,255,0.85)', maxWidth: 400 }}>
              Boards, deadlines and your team — in one calm place.
            </Typography>
          </Box>

          <Typography variant="caption" sx={{ position: 'relative', color: 'rgba(255,255,255,0.7)' }}>
            © {new Date().getFullYear()} Task Flow
          </Typography>
        </Box>
      )}

      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: { xs: 2.5, sm: 4 },
        }}
      >
        <Box
          sx={{
            width: '100%',
            maxWidth: 420,
            p: { xs: 0, sm: 4 },
            borderRadius: 3,
            ...(isMobile ? {} : { bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }),
          }}
        >
          {isMobile && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
              <BrandMark size={30} />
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
