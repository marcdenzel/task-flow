import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import AddIcon from '@mui/icons-material/Add';
import { useAuth } from '../../auth/AuthContext.jsx';

import { teamApi } from '../../services/api.js';
import { userApiExtensions } from '../../services/api.js';
import CreateLeader from './CreateLeader.jsx';


export default function CreateTeam({ open, onClose, onCreated }) {
  const [form, setForm] = useState({
    name: '',
    department: '',
    leader: null,
    isAvailable: true,
  });
  const [leaders, setLeaders] = useState([]);
  const [loadingLeaders, setLoadingLeaders] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const { user: currentUser } = useAuth();
  const isAdmin = currentUser?.role === 'admin';
  const [createLeaderOpen, setCreateLeaderOpen] = useState(false);

  const clearError = (field) => {
    setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    setSubmitError('');
  };

  // Load team leaders when the dialog opens
  useEffect(() => {
    if (!open) return;

    const fetchLeaders = async () => {
      setLoadingLeaders(true);
      try {
        const { data } = await userApiExtensions.getTeamLeaders();
        const all = Array.isArray(data) ? data : [];
        const teamLeaders = all.filter((user) => user.role === 'team_leader');
        setLeaders(teamLeaders);
      } catch {
        setLeaders([]);
      } finally {
        setLoadingLeaders(false);
      }
    };

    void fetchLeaders();
  }, [open]);

  const handleLeaderCreated = (created) => {
    setCreateLeaderOpen(false);
    if (!created) return;

    const leader = { ...created, _id: created._id || created.id };
    setLeaders((prev) => {
      const without = prev.filter(
        (entry) => String(entry._id || entry.id) !== String(leader._id),
      );
      return [...without, leader].sort((a, b) =>
        (a.username || '').localeCompare(b.username || '', undefined, {
          sensitivity: 'base',
        }),
      );
    });
    setForm((prev) => ({ ...prev, leader }));
    setFieldErrors((prev) => ({ ...prev, leader: '' }));
    setSubmitError('');
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    const nextErrors = {};
    const name = form.name.trim();
    const department = form.department.trim();

    if (!name) nextErrors.name = 'Team name is required';
    else if (name.length < 2) nextErrors.name = 'Team name must be at least 2 characters';

    if (!department) nextErrors.department = 'Department is required';

    if (!form.leader) nextErrors.leader = 'Team leader is required';

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setSubmitError('Please fill in the highlighted fields.');
      return;
    }

    setLoading(true);
    setSubmitError('');

    try {
      await teamApi.createTeam({
        name,
        department,
        leader: form.leader._id,
        isAvailable: form.isAvailable,
      });

      setForm({ name: '', department: '', leader: null, isAvailable: true });
      setFieldErrors({});
      onClose();
      onCreated();
    } catch (err) {
      setSubmitError(
        err?.response?.data?.message || 'Could not create the team. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>Create team</DialogTitle>
      <DialogContent>
        <DialogContentText>
          Create a new team. The team leader must already exist as a user with the Team Leader role.
        </DialogContentText>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
          {submitError && (
            <Typography variant="body2" color="error" sx={{ mb: 1 }}>
              {submitError}
            </Typography>
          )}
          <TextField
            id="create-team-name"
            name="name"
            label="Team name"
            required
            fullWidth
            value={form.name}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, name: e.target.value }));
              clearError('name');
            }}
            error={Boolean(fieldErrors.name)}
            helperText={fieldErrors.name}
            slotProps={{ htmlInput: { minLength: 2 } }}
          />
          <TextField
            id="create-team-department"
            name="department"
            label="Department"
            required
            fullWidth
            value={form.department}
            placeholder="e.g. Engineering"
            onChange={(e) => {
              setForm((prev) => ({ ...prev, department: e.target.value }));
              clearError('department');
            }}
            error={Boolean(fieldErrors.department)}
            helperText={fieldErrors.department}
          />
          <Autocomplete
            id="create-team-leader"
            value={form.leader}
            onChange={(_, value) => {
              setForm((prev) => ({ ...prev, leader: value }));
              clearError('leader');
            }}
            loading={loadingLeaders}
            options={leaders}
            getOptionLabel={(option) => (option ? option.username : '')}
            isOptionEqualToValue={(option, value) =>
              String(option?._id || option?.id) === String(value?._id || value?.id)
            }
            filterOptions={(options, { inputValue }) => {
              if (!inputValue) return options;
              const needle = inputValue.toLowerCase().trim();
              return options.filter(
                (o) =>
                  String(o.username || '').toLowerCase().includes(needle) ||
                  String(o.department || '').toLowerCase().includes(needle),
              );
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Team leader"
                placeholder="Search leaders…"
                required
                fullWidth
                error={Boolean(fieldErrors.leader)}
                helperText={fieldErrors.leader || 'Only users with the Team Leader role appear here.'}
              />
            )}
          />
          {isAdmin && !loadingLeaders && leaders.length === 0 && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 1 }}>
              <Typography variant="body2" color="text.secondary">
                No team leaders yet.
              </Typography>
              <Button
                size="small"
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={() => setCreateLeaderOpen(true)}
              >
                Create team leader
              </Button>
            </Box>
          )}
          <Box
            component="label"
            sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 500, color: 'text.primary' }}
          >
            <input
              type="checkbox"
              checked={form.isAvailable}
              onChange={(e) => setForm((prev) => ({ ...prev, isAvailable: e.target.checked }))}
              sx={{ color: 'primary.main' }}
            />
            Available
          </Box>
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

    {isAdmin && (
      <CreateLeader
        open={createLeaderOpen}
        onClose={() => setCreateLeaderOpen(false)}
        onCreated={handleLeaderCreated}
      />
    )}
    </>
  );
}
