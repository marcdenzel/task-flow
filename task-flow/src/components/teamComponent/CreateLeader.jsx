import { useState } from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { usersApi } from '../../services/api.js';

export default function CreateLeader({ open, onClose, onCreated }) {
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    department: '',
  });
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
    const email = form.email.trim();
    const password = form.password;
    const department = form.department.trim();

    if (!username) nextErrors.username = 'Username is required';
    else if (username.length < 4) nextErrors.username = 'Username must be at least 4 characters';

    if (!email) nextErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = 'Enter a valid email address';

    if (!password) nextErrors.password = 'Password is required';
    else if (password.length < 8) nextErrors.password = 'Password must be at least 8 characters';

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setSubmitError('Please fill in the highlighted fields.');
      return;
    }

    setLoading(true);
    setSubmitError('');

    try {
      const { data } = await usersApi.createUser({
        username,
        email,
        password,
        department: department || 'Unassigned',
        role: 'team_leader',
        status: 'employed',
      });

      setForm({
        username: '',
        email: '',
        password: '',
        department: '',
      });
      setFieldErrors({});
      onClose();
      onCreated(data?.user);
    } catch (err) {
      setSubmitError(
        err?.response?.data?.message || 'Could not create the team leader. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>Create team leader</DialogTitle>
      <DialogContent>
        <DialogContentText>
          Create a new user account with the Team Leader role so they can lead a
          team.
        </DialogContentText>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
          {submitError && (
            <Typography variant="body2" color="error" sx={{ mb: 1 }}>
              {submitError}
            </Typography>
          )}
          <TextField
            id="create-leader-username"
            name="username"
            label="Username"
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
          />
          <TextField
            id="create-leader-email"
            name="email"
            label="Email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            fullWidth
            value={form.email}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, email: e.target.value }));
              clearError('email');
            }}
            error={Boolean(fieldErrors.email)}
            helperText={fieldErrors.email}
          />
          <TextField
            id="create-leader-password"
            name="password"
            label="Password"
            type="password"
            autoComplete="new-password"
            required
            fullWidth
            value={form.password}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, password: e.target.value }));
              clearError('password');
            }}
            error={Boolean(fieldErrors.password)}
            helperText={fieldErrors.password || 'At least 8 characters.'}
          />
          <TextField
            id="create-leader-department"
            name="department"
            label="Department"
            fullWidth
            value={form.department}
            placeholder="e.g. Engineering"
            onChange={(e) => {
              setForm((prev) => ({ ...prev, department: e.target.value }));
              clearError('department');
            }}
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'flex-end', gap: 1, px: 2, py: 1.5 }}>
        <Button variant="outlined" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? <CircularProgress size={20} color="inherit" /> : 'Create leader'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
