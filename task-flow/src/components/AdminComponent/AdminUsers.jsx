
import {
    useCallback, useEffect , useState
} from 'react';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { usersApi } from '../../services/api.js';
import { useAuth } from '../../auth/AuthContext.jsx';


function AdminUsers(){
    
    const { user: currentUser } = useAuth();
    const [users, setUsers] = useState([]);
    const [loading , setLoading] = useState(false);
    const [error , setError ]  = useState('');
    const [ deletingId  , setDeletingId] = useState(null);
    
    const loadUsers = useCallback(async () => {
        try {
            const { data } = await usersApi.getAllUser();
            setUsers(data);

        } catch (err) {
            setError(err?.response?.data?.message || 'Could not load users');
        } finally {
            setLoading(false);
        }
    }, []);

    const handleRefresh = () => {
        setLoading(true);
        setError('');
        loadUsers();
    };

    useEffect(() => {
        const bootstrap = async () => {
            await loadUsers();
        };
        void bootstrap();
    }, [loadUsers]);


    const handleDelete = async(id) => {
        setDeletingId(id);
        setError('')

         try{
             await usersApi.deleteUserById(id);
            setUsers((prev) => prev.filter((u) => u._id !== id));
            
        }catch(err){
            setError(err?.response?.data?.message || 'Could not delete users');
        }finally{
            setDeletingId(null);
        }
    } 

    if (loading) {
        return (
        <Box sx={{ display: 'grid', placeItems: 'center', minHeight: 240 }}>
            <CircularProgress />
        </Box>
        );
    }

return (
    <Box sx={{ maxWidth: 720, mx: 'auto' }}>
      <Stack
        direction="row"
        sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 2 }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          Users
        </Typography>
        <Button variant="outlined" onClick={handleRefresh}>
          Refresh
        </Button>
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Stack spacing={1.5}>
        {users.map((u) => (
          <Paper
            key={u._id}
            variant="outlined"
            sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2 }}
          >
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="body1" sx={{ fontWeight: 600 }} noWrap>
                {u.username}
              </Typography>
              <Typography variant="body2" color="text.secondary" noWrap>
                {u.email}
              </Typography>
            </Box>
            <Typography
              variant="caption"
              sx={{ textTransform: 'uppercase', fontWeight: 700 }}
            >
              {u.role}
            </Typography>
            <Button
              color="error"
              size="small"
              disabled={u._id === currentUser?.id || deletingId === u._id}
              onClick={() => handleDelete(u._id)}
            >
              {deletingId === u._id ? 'Deleting…' : 'Delete'}
            </Button>
          </Paper>
        ))}
        {users.length === 0 && (
          <Typography color="text.secondary">No users found.</Typography>
        )}
      </Stack>
    </Box>
  );
}

export default AdminUsers;
