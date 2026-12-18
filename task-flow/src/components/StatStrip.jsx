import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

/**
 * Compact single-surface stats summary.
 * items: [{ label: string, value: ReactNode, hint?: string, tone?: 'error' | 'warning' | 'success' }]
 */
export default function StatStrip({ items = [], sx }) {
  return (
    <Paper
      variant="outlined"
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        columnGap: 4,
        rowGap: 1.5,
        px: 2,
        py: 1.5,
        ...sx,
      }}
    >
      {items.map((item) => (
        <Box key={item.label} sx={{ minWidth: 84 }}>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: 'block', fontSize: 11, lineHeight: 1.4 }}
          >
            {item.label}
          </Typography>
          <Typography
            component="div"
            sx={{
              fontSize: 18,
              fontWeight: 600,
              lineHeight: 1.3,
              color: item.tone ? `${item.tone}.main` : 'text.primary',
            }}
          >
            {item.value}
          </Typography>
          {item.hint ? (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: 'block', fontSize: 11 }}
            >
              {item.hint}
            </Typography>
          ) : null}
        </Box>
      ))}
    </Paper>
  );
}
