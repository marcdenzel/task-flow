import SpaceDashboardIcon from '@mui/icons-material/SpaceDashboard';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import GroupsIcon from '@mui/icons-material/Groups';
import PersonIcon from '@mui/icons-material/Person';

// Default navigation entries. Consumers can override any of these via props.
export const DEFAULT_NAV_ITEMS = [
  { id: 'board', label: 'Board', path: '/', icon: SpaceDashboardIcon },
  { id: 'my-tasks', label: 'My Tasks', path: '/my-tasks', icon: TaskAltIcon },
  { id: 'team', label: 'Teams', path: '/team', icon: GroupsIcon },
  { id: 'users', label: 'Users', path: '/admin/users', icon: PersonIcon, roles: ['admin'] }
];

export const DEFAULT_USER = {
  name: 'Devin Vance',
  role: 'Admin',
  initials: 'DV',
};
