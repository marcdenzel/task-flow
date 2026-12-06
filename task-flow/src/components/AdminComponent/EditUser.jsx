import { useState } from 'react';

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

import { usersApi } from '../../services/api.js';
import { ROLE_OPTIONS, STATUS_OPTIONS } from './userOptions.js';

export default function EditUserDialog({ open, user, onClose, onUpdated }) {
  const [form, setForm] = useState(() => ({
    username: user?.username || '',
    department: user?.department || '',
    status: user?.status || 'employed',
    role: user?.role || 'engineer',
  }));
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const clearError = (field) => {
    setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    setSubmitError('');
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    const nextErrors = {};
    const username = form.username.trim();
    const department = form.department.trim();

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
      await usersApi.updateUserById(user._id || user.id, {
        username,
        department: department || 'Unassigned',
        role: form.role,
        status: form.status,
      });

      setSubmitError('');
      onClose?.();
      onUpdated?.();
    } catch (err) {
      setSubmitError(
        err?.response?.data?.message || 'Could not update the employee. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (loading) return;
    onClose?.();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <Box component="form" onSubmit={handleSubmit} noValidate sx={{ p: 3 }}>
        <DialogTitle sx={{ fontWeight: 700, mb: 1 }}>
          Edit employee
        </DialogTitle>

        <DialogContent dividers sx={{ pt: 0 }}>
          <DialogContentText sx={{ mb: 2 }}>
            Update the employee record. Role and status changes require admin access.
          </DialogContentText>

          {submitError && (
            <Typography variant="body2" color="error" sx={{ mb: 2 }}>
              {submitError}
            </Typography>
          )}

          <TextField
            id="edit-username"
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
            id="edit-department"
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
            {STATUS_OPTIONS.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Role"
            value={form.role}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, role: e.target.value }));
              clearError('role');
            }}
            fullWidth
            sx={{ minWidth: 150 }}
          >
            {ROLE_OPTIONS.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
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
