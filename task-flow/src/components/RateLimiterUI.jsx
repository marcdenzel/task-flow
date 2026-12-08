import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import HourglassTopIcon from '@mui/icons-material/HourglassTop';
import RefreshIcon from '@mui/icons-material/Refresh';
import CloseIcon from '@mui/icons-material/Close';
import { ZoomIn } from './transitions/DialogTransitions.jsx';

function formatSeconds(s) {
  const n = Math.max(0, Math.ceil(s));
  if (n >= 60) {
    const m = Math.floor(n / 60);
    const r = n % 60;
    return `${m}:${String(r).padStart(2, '0')}`;
  }
  return `${n}s`;
}

function RateLimitedInterface({
  open = false,
  onClose,
  onRetry,
  title = 'Slow down a moment',
  message = 'Too many requests. Please try again in a moment.',
  retryAfter = 10,
  severity = 'warning', // eslint-disable-line no-unused-vars
}) {
  const total = Math.max(1, Number(retryAfter) || 10);
  const [remaining, setRemaining] = useState(total);

  useEffect(() => {
    if (!open) return undefined;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRemaining(total);
    const start = Date.now();
    const id = setInterval(() => {
      const elapsed = (Date.now() - start) / 1000;
      const next = Math.max(0, total - elapsed);
      setRemaining(next);
      if (next <= 0) clearInterval(id);
    }, 200);
    return () => clearInterval(id);
  }, [open, total]);

  const ready = remaining <= 0;
  const progress = Math.min(100, Math.max(0, ((total - remaining) / total) * 100));

  const handleRetry = () => {
    if (!ready) return;
    if (typeof onRetry === 'function') onRetry();
    if (typeof onClose === 'function') onClose();
  };

  const handleDismiss = () => {
    if (typeof onClose === 'function') onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleDismiss}
      slots={{ transition: ZoomIn }}
      slotProps={{
        transition: { timeout: 220 },
        paper: {
          sx: {
            borderRadius: 2,
            overflow: 'hidden',
            border: (theme) => `1px solid ${theme.alpha(theme.vars.palette.warning.main, 0.24)}`,
          },
        },
      }}
      aria-labelledby="rate-limited-title"
      aria-describedby="rate-limited-description"
      maxWidth="xs"
      fullWidth
    >
      <Box
        sx={{
          height: 4,
          background: (theme) => `linear-gradient(90deg, ${theme.vars.palette.warning.main}, ${theme.vars.palette.error.main})`,
        }}
      />
      <DialogTitle id="rate-limited-title" sx={{ pb: 0.5 }}>
        <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
          <Box
            sx={(theme) => ({
              width: 40,
              height: 40,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: theme.alpha(theme.vars.palette.warning.main, 0.12),
              color: theme.vars.palette.warning.main,
            })}
          >
            <HourglassTopIcon />
          </Box>
          <Typography variant="h6" component="span" sx={{ fontWeight: 600 }}>
            {title}
          </Typography>
        </Stack>
      </DialogTitle>
      <DialogContent>
        <DialogContentText id="rate-limited-description" sx={{ mt: 1 }}>
          {message}
        </DialogContentText>
        <Box sx={{ mt: 2.5 }}>
          <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 0.75 }}>
            <Typography variant="caption" color="text.secondary">
              Cooldown
            </Typography>
            <Typography
              variant="caption"
              sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600, color: ready ? 'success.main' : 'text.primary' }}
            >
              {ready ? 'Ready' : formatSeconds(remaining)}
            </Typography>
          </Stack>
          <LinearProgress
            variant="determinate"
            value={progress}
            color={ready ? 'success' : 'warning'}
            sx={{ height: 6, borderRadius: 3 }}
            aria-label="Rate limit cooldown progress"
          />
        </Box>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.5 }}>
          Tip: space out your requests, or batch updates before submitting.
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button
          onClick={handleDismiss}
          color="inherit"
          startIcon={<CloseIcon fontSize="small" />}
          sx={{ color: 'text.secondary' }}
        >
          Dismiss
        </Button>
        <Button
          onClick={handleRetry}
          variant="contained"
          color={ready ? 'primary' : 'inherit'}
          disabled={!ready}
          startIcon={<RefreshIcon fontSize="small" />}
          sx={{ minWidth: 120 }}
        >
          {ready ? 'Try again' : `Try again in ${formatSeconds(remaining)}`}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default RateLimitedInterface;
export { RateLimitedInterface };



