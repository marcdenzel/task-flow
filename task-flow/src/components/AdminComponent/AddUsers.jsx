import { useMemo, useState } from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Autocomplete from '@mui/material/Autocomplete';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { usersApi } from '../../services/api.js';
import { ROLE_OPTIONS, STATUS_OPTIONS } from './userOptions.js';
export default function CreateUserDialog({ open, onClose, onCreated, departments = [] }) {
  const departmentOptions = useMemo(() => {
    const set = new Set(['Unassigned']);
    departments.forEach((d) => {
      const name = String(d || '').trim();
      if (name && name !== 'Unassigned') set.add(name);
    });
    return [...set].sort();
  }, [departments]);

  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    department: 'Unassigned',
    role: 'engineer',
    status: 'employed',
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
      await usersApi.createUser({
        username,
        email,
        password,
        department: department || 'Unassigned',
        role: form.role,
        status: form.status,
      });

      setForm({
        username: '',
        email: '',
        password: '',
        department: 'Unassigned',
        role: 'engineer',
        status: 'employed',
      });
      setFieldErrors({});
      onClose();
      onCreated();
    } catch (err) {
      setSubmitError(
        err?.response?.data?.message || 'Could not create the user. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>Create user</DialogTitle>
      <DialogContent>
        <DialogContentText>
          Create a new account. The new user will not be logged in automatically.
        </DialogContentText>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
          {submitError && (
            <Typography variant="body2" color="error" sx={{ mb: 1 }}>
              {submitError}
            </Typography>
          )}
          <TextField
            id="create-username"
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
            id="create-email"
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
            id="create-password"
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
          <Autocomplete
            id="create-department"
            freeSolo
            value={form.department}
            onChange={(_, value, reason) => {
              if (reason === 'clear') {
                setForm((prev) => ({ ...prev, department: 'Unassigned' }));
                clearError('department');
                return;
              }
              setForm((prev) => ({ ...prev, department: value || 'Unassigned' }));
              clearError('department');
            }}
            onInputChange={(e, value, reason) => {
              if (reason !== 'input' && reason !== 'clear') return;
              setForm((prev) => ({ ...prev, department: value || 'Unassigned' }));
              clearError('department');
            }}
            options={departmentOptions}
            getOptionLabel={(option) => String(option)}
            filterOptions={(options, { inputValue }) => {
              if (!inputValue) return options;
              const needle = inputValue.toLowerCase().trim();
              return options.filter((o) => String(o).toLowerCase().includes(needle));
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                id="create-department"
                name="department"
                label="Department"
                fullWidth
                placeholder="e.g. Engineering"
                error={Boolean(fieldErrors.department)}
                helperText={fieldErrors.department || 'Choose an existing department or leave as Unassigned.'}
              />
            )}
          />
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
          <TextField
            select
            label="Status"
            value={form.status}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, status: e.target.value }));
              clearError('status');
            }}
            fullWidth
            sx={{ minWidth: 150 }}
          >
            {STATUS_OPTIONS.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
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
          {loading ? <CircularProgress size={20} color="inherit" /> : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
