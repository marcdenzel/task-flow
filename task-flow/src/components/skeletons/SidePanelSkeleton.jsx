import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import { DRAWER_WIDTH } from '../../theme.js';

function SidePanelSkeleton() {
  return (
    <Box
      sx={{
        width: DRAWER_WIDTH,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        p: 2,
        gap: 1.5,
        bgcolor: (theme) => theme.vars.palette.custom.sidebar,
        borderRight: (theme) => `1px solid ${theme.vars.palette.divider}`,
      }}
    >
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <Skeleton variant="rounded" width={32} height={32} animation="wave" />
        <Skeleton variant="text" width={120} height={24} animation="wave" />
      </Stack>
      <Divider />
      <Stack spacing={1}>
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} variant="rounded" height={36} animation="wave" />
        ))}
      </Stack>
      <Skeleton variant="text" width={60} height={16} animation="wave" sx={{ mt: 1 }} />
      <Stack spacing={1}>
        {[0, 1, 2].map((i) => (
          <Stack key={i} direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Skeleton variant="circular" width={10} height={10} animation="wave" />
            <Skeleton variant="text" width={140} height={20} animation="wave" />
          </Stack>
        ))}
      </Stack>
      <Skeleton variant="text" width={100} height={16} animation="wave" sx={{ mt: 1 }} />
      <Stack spacing={1}>
        {[0, 1, 2].map((i) => (
          <Stack key={i} direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Skeleton variant="circular" width={28} height={28} animation="wave" />
            <Stack spacing={0.25} sx={{ flex: 1 }}>
              <Skeleton variant="text" width="70%" height={16} animation="wave" />
              <Skeleton variant="text" width="40%" height={12} animation="wave" />
            </Stack>
            <Skeleton variant="circular" width={8} height={8} animation="wave" />
          </Stack>
        ))}
      </Stack>
      <Box sx={{ flex: 1 }} />
      <Divider />
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <Skeleton variant="circular" width={32} height={32} animation="wave" />
        <Stack spacing={0.25}>
          <Skeleton variant="text" width={100} height={16} animation="wave" />
          <Skeleton variant="text" width={60} height={12} animation="wave" />
        </Stack>
      </Stack>
    </Box>
  );
}

export default SidePanelSkeleton;
