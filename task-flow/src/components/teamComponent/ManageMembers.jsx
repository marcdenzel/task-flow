import { useMemo, useState } from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { teamApi } from '../../services/api.js';
import { roleColor } from '../../utils/formatRole.js';

export default function ManageMembers({ open, team, users, onClose, onSaved }) {
  const [selected, setSelected] = useState(
    (Array.isArray(team?.members) ? team.members : []).map(
      (member) => ({ ...member, _id: member._id || member.id }),
    ),
  );
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    setSubmitError('');

    const ids = selected.map((u) => String(u._id || u.id));

    setLoading(true);
    try {
      await teamApi.updateTeamMembers(team._id || team.id, ids);
      onSaved();
    } catch (err) {
      setSubmitError(
        err?.response?.data?.message || 'Could not update team members. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (_, newValue) => {
    setSelected(Array.isArray(newValue) ? newValue : []);
  };

  const nonAdminUsers = useMemo(
    () =>
      (users || []).filter(
        (u) => u.role !== 'admin' && String(u._id || u.id) !== String(team?.leader?._id || team?.leader?.id),
      ),
    [users, team],
  );

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>Manage team members — {team?.name}</DialogTitle>
      <DialogContent divider sx={{ pt: 0 }}>
        <DialogContentText sx={{ mb: 2 }}>
          Select the members of this team. Admins cannot be team members.
        </DialogContentText>
        {submitError && (
          <Box sx={{ mb: 1 }}>
            <Typography variant="body2" color="error">{submitError}</Typography>
          </Box>
        )}
        <Autocomplete
          id="manage-team-members"
          multiple
          value={selected}
          onChange={handleChange}
          options={nonAdminUsers}
          getOptionLabel={(option) => (option ? option.username : '')}
          filterOptions={(options) => options}
          disableClearable
          renderTags={(value, getTagProps) =>
            value.map((option, index) => (
              <Chip
                {...getTagProps({ index })}
                key={option._id || option.id}
                label={option.username}
                size="small"
                color={roleColor(option.role)}
                variant="outlined"
              />
            ))
          }
          renderInput={(params) => (
            <TextField
              {...params}
              label="Team members"
              placeholder="Add members…"
              helperText="Current leader is always part of the team."
              fullWidth
            />
          )}
        />
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'flex-end', gap: 1, px: 2, py: 1.5 }}>
        <Button variant="outlined" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button variant="contained" onClick={handleSave} disabled={loading}>
          {loading ? <CircularProgress size={20} color="inherit" /> : 'Save members'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
