import { useState } from 'react';

import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import AddIcon from '@mui/icons-material/Add';

import { columnApi } from '../../services/api.js';
import { useColumns } from '../../context/ColumnsContext.jsx';

export default function ManageColumns({ open, onClose }) {
  const {
    columns,
    canManage,
    firstKey,
    doneKey,
    createColumn,
    updateColumn,
    deleteColumn,
    refreshColumns,
  } = useColumns();

  const [newLabel, setNewLabel] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [editing, setEditing] = useState(null); // { id, label }
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null); // { id, label }
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreateError('');
    const next = String(newLabel || '').trim();
    if (next.length < 2 || next.length > 30) {
      setCreateError('Column name must be between 2 and 30 characters.');
      return;
    }
    if (!canManage) return;

    setCreating(true);
    try {
      await createColumn(next);
      setNewLabel('');
      setCreateError('');
    } catch (err) {
      setCreateError(
        err?.response?.data?.message || 'Could not create the column.',
      );
    } finally {
      setCreating(false);
    }
  };

  const handleSaveEdit = async (id, label) => {
    const next = String(label || '').trim();
    if (next.length < 2 || next.length > 30) {
      setEditError('Column name must be between 2 and 30 characters.');
      return;
    }
    if (!canManage) return;

    setSavingEdit(true);
    setEditError('');
    try {
      await updateColumn(id, next);
      setEditing(null);
    } catch (err) {
      setEditError(
        err?.response?.data?.message || 'Could not rename the column.',
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (id) => {
    setDeleteError('');
    setDeletingId(id);
    try {
      await deleteColumn(id);
      setPendingDelete(null);
    } catch (err) {
      setDeleteError(
        err?.response?.data?.message || 'Could not delete the column.',
      );
    } finally {
      setDeletingId(null);
    }
  };

  const columnsList = Array.isArray(columns) ? columns : [];

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          Board columns
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            Columns are shared across the board. Only admins and supervisors
            can add, rename, or remove them. New columns are inserted before
            Done.
          </DialogContentText>

          {createError && (
            <Typography variant="body2" color="error" sx={{ mb: 1 }}>
              {createError}
            </Typography>
          )}

          <Box
            component="form"
            onSubmit={handleCreate}
            noValidate
            sx={{ display: 'flex', gap: 1, mb: 3, flexWrap: 'wrap' }}
          >
            <TextField
              id="new-column-name"
              label="New column"
              placeholder="e.g. QA, Blocked"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              fullWidth
              sx={{ flex: 1, minWidth: 160 }}
              slotProps={{ htmlInput: { maxLength: 30 } }}
              error={Boolean(createError)}
              helperText={createError}
            />
            <Button
              type="submit"
              variant="contained"
              startIcon={<AddIcon />}
              disabled={creating || !canManage}
            >
              {creating ? 'Adding…' : 'Add'}
            </Button>
          </Box>

          <Box sx={{ mb: 1 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Existing columns
            </Typography>
            {columnsList.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No columns configured.
              </Typography>
            ) : (
              <List dense disablePadding>
                {columnsList.map((column) => {
                  const id = column._id || column.id;
                  const isEditing = editing?.id === id;
                  const isFirst = column.key === firstKey;
                  const isDone = column.kind === 'done';

                  return (
                    <ListItem
                      key={id}
                      sx={{
                        py: 0.75,
                        borderRadius: 1,
                        '&:hover': { bgcolor: 'action.hover' },
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      {isEditing ? (
                        <TextField
                          autoFocus
                          value={editing.label}
                          onChange={(e) =>
                            setEditing({ ...editing, label: e.target.value })}
                          slotProps={{ htmlInput: { maxLength: 30 } }}
                          sx={{ flex: 1, minWidth: 120, mr: 1 }}
                        />
                      ) : (
                        <ListItemButton sx={{ flex: 1, minWidth: 0 }}>
                          <ListItemText
                            primary={
                              <Typography
                                sx={{ fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                              >
                                {column.label}
                              </Typography>
                            }
                            secondary={
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{ whiteSpace: 'nowrap' }}
                              >
                                {column.key}
                              </Typography>
                            }
                          />
                        </ListItemButton>
                      )}
                      <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
                        <IconButton
                          size="small"
                          variant="outlined"
                          onClick={() =>
                            setEditing({ id, label: column.label })
                          }
                          disabled={!canManage}
                          sx={{ p: 0.5 }}
                          title="Rename column"
                        >
                          <EditOutlinedIcon fontSize="small" />
                        </IconButton>
                        <Tooltip
                          title={
                            isDone
                              ? 'The Done column cannot be deleted'
                              : isFirst
                                ? 'The first column cannot be deleted'
                                : undefined
                          }
                        >
                          <IconButton
                            size="small"
                            variant="text"
                            color="error"
                            onClick={() =>
                              setPendingDelete({ id, label: column.label })
                            }
                            disabled={
                              deletingId === id ||
                              !canManage ||
                              isDone ||
                              isFirst
                            }
                            sx={{ p: 0.5 }}
                          >
                            <DeleteIcon fontSize="small" aria-hidden="true" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </ListItem>
                  );
                })}
              </List>
            )}
          </Box>

          {editError && (
            <Typography variant="body2" color="error" sx={{ mt: 1, mb: 1 }}>
              {editError}
            </Typography>
          )}

          <DialogActions sx={{ justifyContent: 'flex-end', gap: 1, px: 2, py: 1.5 }}>
            <Button variant="outlined" onClick={onClose}>
              Close
            </Button>
          </DialogActions>
        </DialogContent>
      </Dialog>

      {pendingDelete && (
        <Dialog
          open
          onClose={() => setPendingDelete(null)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle sx={{ fontWeight: 700 }}>
            Delete column?
          </DialogTitle>
          <DialogContent>
            {deleteError && (
              <Typography variant="body2" color="error" sx={{ mb: 1 }}>
                {deleteError}
              </Typography>
            )}
            <DialogContentText>
              Delete “{pendingDelete.label}”? Tasks can only stay in columns
              that exist.
            </DialogContentText>
          </DialogContent>
          <DialogActions sx={{ justifyContent: 'flex-end', gap: 1, px: 2, py: 1.5 }}>
            <Button variant="outlined" onClick={() => setPendingDelete(null)}>
              Cancel
            </Button>
            <Button
              variant="contained"
              color="error"
              onClick={() => handleDelete(pendingDelete.id)}
              disabled={deletingId === pendingDelete.id || !canManage}
            >
              {deletingId === pendingDelete.id ? 'Deleting…' : 'Delete'}
            </Button>
          </DialogActions>
        </Dialog>
      </>
  );
}
