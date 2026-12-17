import { useState } from 'react';

import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  TextField,
  Typography,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';

import { categoryApi } from '../../services/api.js';

export default function ManageCategories({ open, categories, onClose, onChanged }) {
  const [name, setName] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreateError('');
    const next = String(name || '').trim();
    if (next.length < 2 || next.length > 40) {
      setCreateError('Category name must be between 2 and 40 characters.');
      return;
    }

    setCreating(true);
    try {
      await categoryApi.create(next);
      setName('');
      setCreateError('');
      await onChanged?.();
    } catch (err) {
      setCreateError(
        err?.response?.data?.message || 'Could not create the category.',
      );
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id) => {
    setDeleteError('');
    setDeletingId(id);
    try {
      await categoryApi.remove(id);
      setPendingDelete(null);
      await onChanged?.();
    } catch (err) {
      setDeleteError(
        err?.response?.data?.message || 'Could not delete the category.',
      );
    } finally {
      setDeletingId(null);
    }
  };

  const categoriesList = Array.isArray(categories) ? categories : [];

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          Task categories
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            Categories are shared across all tasks. Only admins and supervisors
            can add or remove them.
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
              id="new-category-name"
              label="New category"
              placeholder="e.g. Bug, Feature, Improvement"
              value={name}
              onChange={(e) => setName(e.target.value)}
              fullWidth
              sx={{ flex: 1, minWidth: 160 }}
              slotProps={{ htmlInput: { maxLength: 40 } }}
              error={Boolean(createError)}
              helperText={createError}
            />
            <Button
              type="submit"
              variant="contained"
              startIcon={<AddIcon />}
              disabled={creating}
            >
              {creating ? 'Adding…' : 'Add'}
            </Button>
          </Box>

          <Box sx={{ mb: 1 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Existing categories
            </Typography>
            {categoriesList.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No categories yet.
              </Typography>
            ) : (
              <List dense disablePadding>
                {categoriesList.map((category) => {
                  const id = category._id || category.id;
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
                      <ListItemButton sx={{ flex: 1, minWidth: 0 }}>
                        <ListItemText
                          primary={category.name}
                          slotProps={{
                            primary: {
                              sx: { fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
                            },
                          }}
                        />
                      </ListItemButton>
                      <ListItemIcon sx={{ minWidth: 'auto', ml: 1 }}>
                        <Button
                          size="small"
                          variant="text"
                          color="error"
                          aria-label={`Delete category ${category.name}`}
                          onClick={() => setPendingDelete({ id, name: category.name })}
                          disabled={deletingId === id}
                          sx={{ p: 0.5 }}
                        >
                          <DeleteIcon fontSize="small" aria-hidden="true" />
                        </Button>
                      </ListItemIcon>
                    </ListItem>
                  );
                })}
              </List>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'flex-end', gap: 1, px: 2, py: 1.5 }}>
          <Button variant="outlined" onClick={onClose}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {pendingDelete && (
        <Dialog
          open
          onClose={() => setPendingDelete(null)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle sx={{ fontWeight: 700 }}>
            Delete category?
          </DialogTitle>
          <DialogContent>
            {deleteError && (
              <Typography variant="body2" color="error" sx={{ mb: 1 }}>
                {deleteError}
              </Typography>
            )}
            <DialogContentText>
              Delete “{pendingDelete.name}”? Tasks using this category will
              become uncategorized.
            </DialogContentText>
          </DialogContent>
          <DialogActions sx={{ justifyContent: 'flex-end', gap: 1, px: 2, py: 1.5 }}>
            <Button variant="outlined" onClick={() => setPendingDelete(null)}>
              Cancel
            </Button>
            <Button
              variant="contained"
              color="error"
              onClick={() => {
                setDeleteError('');
                handleDelete(pendingDelete.id);
              }}
              disabled={deletingId === pendingDelete.id}
            >
              {deletingId === pendingDelete.id ? 'Deleting…' : 'Delete'}
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </>
  );
}
