import {
  useCallback, useEffect, useMemo, useState,
} from 'react';

import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Alert,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';

import { teamApi } from '../../services/api.js';
import { formatRole, roleColor } from '../../utils/formatRole.js';
import EditTeamMember from './EditTeamMember.jsx';

export default function ManageMembers({ open, team, onClose, onSaved }) {
  const [members, setMembers] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [candidatesLoading, setCandidatesLoading] = useState(false);
  const [candidateError, setCandidateError] = useState('');
  const [selectedCandidates, setSelectedCandidates] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [editingMember, setEditingMember] = useState(null);

  const leaderId = String(team?.leader?._id || team?.leader?.id || '');

  const loadCandidates = useCallback(async () => {
    setCandidatesLoading(true);
    setCandidateError('');
    try {
      const { data } = await teamApi.getMemberCandidates();
      setCandidates(Array.isArray(data) ? data : []);
    } catch (err) {
      setCandidateError(
        err?.response?.data?.message || 'Could not load member candidates.',
      );
    } finally {
      setCandidatesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;

    const bootstrap = async () => {
      const existing = Array.isArray(team?.members) ? team.members : [];
      const next = existing
        .filter(Boolean)
        .filter(
          (m) => String(m._id || m.id) !== leaderId,
        )
        .map((m) => ({ ...m, _id: m._id || m.id }));
      setMembers(next);
      setSelectedCandidates([]);
      await loadCandidates();
    };

    void bootstrap();
  }, [open, team, leaderId, loadCandidates]);

  const memberIds = useMemo(
    () => new Set(members.map((m) => String(m._id || m.id))),
    [members],
  );

  const availableCandidates = useMemo(() => {
    return candidates.filter(
      (c) =>
        c.role !== 'admin' &&
        c.status !== 'resigned' &&
        String(c._id || c.id) !== leaderId &&
        !memberIds.has(String(c._id || c.id)),
    );
  }, [candidates, leaderId, memberIds]);

  const handleAdd = () => {
    if (selectedCandidates.length === 0) return;
    const incoming = selectedCandidates.filter(
      (c) => !memberIds.has(String(c._id || c.id)),
    );
    if (incoming.length === 0) return;
    setMembers((prev) => [...prev, ...incoming]);
    setSelectedCandidates([]);
  };

  const handleRemove = (id) => {
    setMembers((prev) => prev.filter((m) => String(m._id || m.id) !== id));
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();

    const ids = members.map((m) => String(m._id || m.id));

    setSaving(true);
    setSaveError('');
    try {
      await teamApi.updateTeamMembers(team._id || team.id, ids);
      onSaved?.();
    } catch (err) {
      setSaveError(
        err?.response?.data?.message || 'Could not update team members. Please try again.',
      );
      console.error('updateTeamMembers failed:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleMemberUpdated = (updatedUser) => {
    setMembers((prev) =>
      prev.map((m) =>
        String(m._id || m.id) === String(updatedUser._id || updatedUser.id)
          ? updatedUser
          : m,
      ),
    );
    setEditingMember(null);
  };

  if (!open) return null;

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          Manage team members — {team?.name}
        </DialogTitle>
        <DialogContent dividers sx={{ pt: 0 }}>
          <DialogContentText sx={{ mb: 2 }}>
            Current leader: <strong>{team?.leader?.username || '—'}</strong>
          </DialogContentText>

          {saveError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {saveError}
            </Alert>
          )}

          {candidateError && (
            <Typography variant="body2" color="error" sx={{ mb: 1 }}>
              {candidateError}
            </Typography>
          )}

          <Box
            sx={{
              display: 'flex',
              gap: 1,
              mb: 2,
              flexWrap: 'wrap',
              alignItems: 'center',
            }}
          >
            <Autocomplete
              id="manage-member-candidate"
              multiple
              value={selectedCandidates}
              onChange={(_, values) => setSelectedCandidates(values || [])}
              options={availableCandidates}
              getOptionLabel={(option) => (option ? option.username : '')}
              filterOptions={(options, { inputValue }) => {
                if (!inputValue) return options;
                const needle = String(inputValue).toLowerCase().trim();
                return options.filter(
                  (o) =>
                    String(o.username || '').toLowerCase().includes(needle) ||
                    String(o.department || '').toLowerCase().includes(needle) ||
                    String(o.role || '').toLowerCase().includes(needle),
                );
              }}
              disableClearable
              disabled={candidatesLoading || availableCandidates.length === 0}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Add members"
                  placeholder="Search engineers…"
                  helperText="Engineers and unassigned members. Admins and resigned users are excluded."
                  fullWidth
                  sx={{ minWidth: 260, flex: 1 }}
                />
              )}
            />
            <Button
              startIcon={<AddIcon />}
              onClick={handleAdd}
              disabled={
                selectedCandidates.length === 0 ||
                candidatesLoading ||
                availableCandidates.length === 0
              }
              sx={{ whiteSpace: 'nowrap', height: 44 }}
            >
              {selectedCandidates.length > 0
                ? `Add (${selectedCandidates.length})`
                : 'Add'}
            </Button>
          </Box>

          <TableContainer sx={{ overflowX: 'auto' }}>
            <Table size="small" sx={{ minWidth: 720 }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                    Member
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                    Role
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                    Department
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                    Status
                  </TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {members.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 2 }}>
                      <Typography variant="body2" color="text.secondary">
                        No members yet.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  members.map((m) => {
                    const id = String(m._id || m.id);
                    const canEdit =
                      m.role !== 'supervisor' && m.role !== 'admin';
                    return (
                      <TableRow key={id} hover>
                        <TableCell
                          sx={{
                            fontWeight: 600,
                            minWidth: 0,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                          title={m.username}
                        >
                          {m.username}
                        </TableCell>
                        <TableCell sx={{ minWidth: 0, whiteSpace: 'nowrap' }}>
                          <Chip
                            size="small"
                            label={formatRole(m.role)}
                            color={roleColor(m.role)}
                            sx={{ textTransform: 'capitalize', fontSize: 11.5 }}
                          />
                        </TableCell>
                        <TableCell
                          sx={{
                            minWidth: 0,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                          title={m.department || 'Unassigned'}
                        >
                          {m.department || 'Unassigned'}
                        </TableCell>
                        <TableCell sx={{ minWidth: 0, whiteSpace: 'nowrap' }}>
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
                        <TableCell align="center" sx={{ whiteSpace: 'nowrap' }}>
                          <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
                            {canEdit && (
                              <Button
                                size="small"
                                startIcon={<EditIcon fontSize="small" />}
                                onClick={() => setEditingMember(m)}
                                sx={{ px: 0.75, whiteSpace: 'nowrap' }}
                              >
                                Edit
                              </Button>
                            )}
                            <Button
                              size="small"
                              startIcon={<DeleteIcon fontSize="small" />}
                              onClick={() => handleRemove(id)}
                              sx={{ px: 0.75, whiteSpace: 'nowrap' }}
                            >
                              Remove
                            </Button>
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'flex-end', gap: 1, px: 2, py: 1.5 }}>
          <Button variant="outlined" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Saving…' : 'Save members'}
          </Button>
        </DialogActions>
      </Dialog>

      {editingMember && (
        <EditTeamMember
          key={editingMember._id || editingMember.id}
          open
          team={team}
          member={editingMember}
          onClose={() => setEditingMember(null)}
          onUpdated={handleMemberUpdated}
        />
      )}
    </>
  );
}
