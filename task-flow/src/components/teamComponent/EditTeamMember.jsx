import { useMemo, useState } from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { useAuth } from '../../auth/AuthContext.jsx';
import { teamApi } from '../../services/api.js';

export default function EditTeamMember({ open, team, member, onClose, onUpdated }) {
  const { user: currentUser } = useAuth();
  const isAdmin = currentUser?.role === 'admin';

  const [form, setForm] = useState({
    username: member?.username || '',
    department: member?.department || '',
    role: member?.role || 'engineer',
    status: member?.status || 'employed',
  });
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const isLeader =
    String(member?._id || member?.id) === String(team?.leader?._id || team?.leader?.id);

  const roleOptions = useMemo(() => {
    if (isLeader) {
      return [{ value: 'team_leader', label: 'Team Leader (leader)' }];
    }
    if (isAdmin) {
      return [
        { value: 'engineer', label: 'Engineer' },
        { value: 'team_leader', label: 'Team Leader' },
        { value: 'supervisor', label: 'Supervisor' },
      ];
    }
    return [
      { value: 'engineer', label: 'Engineer' },
      { value: 'team_leader', label: 'Team Leader' },
    ];
  }, [isAdmin, isLeader]);

  const clearError = (field) => {
    setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    setSubmitError('');
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    const nextErrors = {};
    const username = form.username.trim();

    if (!username) nextErrors.username = 'Employee name is required';
    else if (username.length < 4) nextErrors.username = 'Name must be at least 4 characters';

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setSubmitError('Please fill in the highlighted fields.');
      return;
    }

    setLoading(true);
    setSubmitError('');

    try {
      const { data } = await teamApi.updateTeamMember(
        team._id || team.id,
        member._id || member.id,
        {
          username,
          department: form.department || 'Unassigned',
          role: form.role,
          status: form.status,
        },
      );

      setSubmitError('');
      onClose?.();
      onUpdated?.(data?.user);
    } catch (err) {
      setSubmitError(
        err?.response?.data?.message || 'Could not update the member. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (loading) return;
    onClose?.();
  };

  if (!open) return null;

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <Box component="form" onSubmit={handleSubmit} noValidate sx={{ p: 3 }}>
        <DialogTitle sx={{ fontWeight: 700, mb: 1 }}>
          Edit team member
        </DialogTitle>

        <DialogContent dividers sx={{ pt: 0 }}>
          <DialogContentText sx={{ mb: 2 }}>
            Update the member record. Changing the department or role requires
            admin access.
          </DialogContentText>

          {submitError && (
            <Typography variant="body2" color="error" sx={{ mb: 2 }}>
              {submitError}
            </Typography>
          )}

          <TextField
            id="edit-member-username"
            name="username"
            label="Employee name"
            autoComplete="username"
            required
            fullWidth
            value={form.username}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, username: e.target.value }));
              clearError('username');
            }}
            error={Boolean(fieldErrors.username)}
            helperText={fieldErrors.username}
            slotProps={{ htmlInput: { minLength: 4 } }}
            sx={{ mb: 2 }}
          />

          <TextField
            id="edit-member-department"
            name="department"
            label="Department"
            fullWidth
            value={form.department}
            placeholder="e.g. Engineering"
            onChange={(e) => {
              setForm((prev) => ({ ...prev, department: e.target.value }));
              clearError('department');
            }}
            sx={{ mb: 2 }}
          />

          <TextField
            select
            label="Status"
            value={form.status}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, status: e.target.value }));
              clearError('status');
            }}
            fullWidth
            sx={{ minWidth: 150, mb: 2 }}
          >
            <MenuItem value="employed">Employed</MenuItem>
            <MenuItem value="resigned">Resigned</MenuItem>
          </TextField>

          <TextField
            select
            label="Role"
            value={form.role}
            disabled={isLeader}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, role: e.target.value }));
              clearError('role');
            }}
            fullWidth
            sx={{ minWidth: 150 }}
          >
            {roleOptions.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>

          {isLeader && (
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
              The team leader must keep the team_leader role.
            </Typography>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button variant="outlined" onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? <CircularProgress size={20} color="inherit" /> : 'Save changes'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
