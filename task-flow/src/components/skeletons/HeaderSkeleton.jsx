import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import { DRAWER_WIDTH, HEADER_HEIGHT } from '../../theme.js';

function HeaderSkeleton() {
  return (
    <Box
      component="header"
      sx={{
        height: HEADER_HEIGHT,
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        px: { xs: 1.5, sm: 2.5 },
        bgcolor: (theme) => theme.vars.palette.custom.header,
        borderBottom: (theme) => `1px solid ${theme.vars.palette.divider}`,
      }}
    >
      <Skeleton variant="circular" width={32} height={32} animation="wave" />
      <Skeleton variant="text" width={120} height={28} animation="wave" />
      <Box sx={{ flex: 1 }} />
      <Skeleton variant="rounded" width={220} height={32} animation="wave" sx={{ display: { xs: 'none', sm: 'block' } }} />
      <Stack direction="row" spacing={1} sx={{ display: { xs: 'none', md: 'flex' } }}>
        <Skeleton variant="circular" width={28} height={28} animation="wave" />
        <Skeleton variant="circular" width={28} height={28} animation="wave" />
      </Stack>
      <Skeleton variant="circular" width={32} height={32} animation="wave" />
    </Box>
  );
}

export default HeaderSkeleton;
export { HeaderSkeleton };
export { DRAWER_WIDTH };
