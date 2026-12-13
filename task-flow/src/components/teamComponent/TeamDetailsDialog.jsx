import { useMemo } from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';

import { formatRole, roleColor } from '../../utils/formatRole.js';

export default function TeamDetailsDialog({ open, team, onClose }) {
  const leader = team?.leader || {};
  const leaderId = String(leader._id || leader.id || '');
  const members = Array.isArray(team?.members) ? team.members : [];
  const dedupedMembers = members.filter(
    (m) => m && String(m._id || m.id) !== leaderId,
  );

  const memberCount = dedupedMembers.length + (leaderId ? 1 : 0);
  const isAvailable = team?.isAvailable !== false;

  const rows = useMemo(() => {
    const list = [];
    const leader = team?.leader || {};
    const leaderId = String(leader._id || leader.id || '');
    if (leaderId) {
      list.push({ ...leader, isLeader: true });
    }
    for (const m of dedupedMembers) {
      list.push({ ...m, isLeader: false });
    }
    return list.sort((a, b) =>
      (a.username || '').localeCompare(b.username || '', undefined, {
        sensitivity: 'base',
      }),
    );
  }, [team?.leader, dedupedMembers]);

  if (!open || !team) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>
        Team — {team.name}
      </DialogTitle>
      <DialogContent divider sx={{ pt: 0 }}>
        <DialogContentText sx={{ mb: 2 }}>
          Overview of the team and its members.
        </DialogContentText>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: 2,
            mb: 3,
          }}
        >
          <Box
            sx={{ p: 1.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}
          >
            <Typography variant="caption" color="text.secondary">
              Department
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {team.department || 'Unassigned'}
            </Typography>
          </Box>
          <Box
            sx={{ p: 1.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}
          >
            <Typography variant="caption" color="text.secondary">
              Availability
            </Typography>
            <Chip
              size="small"
              label={isAvailable ? 'Available' : 'Unavailable'}
              color={isAvailable ? 'success' : 'default'}
              sx={{ fontSize: 11.5 }}
            />
          </Box>
          <Box
            sx={{ p: 1.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}
          >
            <Typography variant="caption" color="text.secondary">
              Members
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {memberCount}
            </Typography>
          </Box>
          <Box
            sx={{ p: 1.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}
          >
            <Typography variant="caption" color="text.secondary">
              Team leader
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {leader.username || '—'}
            </Typography>
          </Box>
        </Box>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Member</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Role</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Department</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      No members assigned yet.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((m) => (
                  <TableRow key={`${team._id || team.id}-${m._id || m.id}`} hover>
                    <TableCell sx={{ fontWeight: 600, minWidth: 0 }}>
                      {m.username}
                      {m.isLeader && (
                        <Chip
                          size="small"
                          label="Leader"
                          color="default"
                          sx={{ ml: 0.5, fontSize: 10, fontWeight: 700 }}
                        />
                      )}
                    </TableCell>
                    <TableCell sx={{ minWidth: 0 }}>
                      <Chip
                        size="small"
                        label={formatRole(m.role)}
                        color={roleColor(m.role)}
                        sx={{ textTransform: 'capitalize', fontSize: 11.5 }}
                      />
                    </TableCell>
                    <TableCell sx={{ minWidth: 0 }}>
                      {m.department || 'Unassigned'}
                    </TableCell>
                    <TableCell sx={{ minWidth: 0 }}>
                      <Chip
                        size="small"
                        label={
                          (m.status || 'employed')
                            .charAt(0)
                            .toUpperCase() + (m.status || 'employed').slice(1)
                        }
                        color={(m.status || 'employed') === 'resigned' ? 'default' : 'success'}
                        sx={{ textTransform: 'none', fontSize: 11.5 }}
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'flex-end', gap: 1, px: 2, py: 1.5 }}>
        <Button variant="outlined" onClick={onClose}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
