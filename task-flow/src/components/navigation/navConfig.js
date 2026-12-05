import SpaceDashboardIcon from '@mui/icons-material/SpaceDashboard';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import GroupsIcon from '@mui/icons-material/Groups';
import SettingsIcon from '@mui/icons-material/Settings';

// Default navigation entries. Consumers can override any of these via props.
export const DEFAULT_NAV_ITEMS = [
  { id: 'board', label: 'Board', path: '/', icon: SpaceDashboardIcon },
  { id: 'my-tasks', label: 'My Tasks', path: '/my-tasks', icon: TaskAltIcon },
  { id: 'team', label: 'Team', path: '/team', icon: GroupsIcon },
  { id: 'users', label: 'Users', path: '/admin/users', icon: GroupsIcon, roles: ['admin'] }
];

export const DEFAULT_TEAMS = [
  { id: 'frontend', name: 'Front End Engineer', colorToken: 'teamFrontend' },
  { id: 'backend', name: 'Back End Engineer', colorToken: 'teamBackend' },
  { id: 'qa', name: 'Quality Assurance', colorToken: 'teamQA' },
];

export const DEFAULT_ENGINEERS = [
  { id: 'shiro', name: 'Shiro', role: 'Frontend', status: 'online' },
  { id: 'kira', name: 'Kira', role: 'Backend', status: 'online' },
  { id: 'johnny', name: 'Johnny Joestar', role: 'QA', status: 'away' },
];

export const DEFAULT_USER = {
  name: 'Devin Vance',
  role: 'Admin',
  initials: 'DV',
};

export const DEFAULT_FOOTER_ITEMS = [
  { id: 'settings', label: 'Settings', path: '/settings', icon: SettingsIcon },
];
