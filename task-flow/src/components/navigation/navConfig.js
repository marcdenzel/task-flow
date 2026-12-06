import SpaceDashboardIcon from '@mui/icons-material/SpaceDashboard';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import GroupsIcon from '@mui/icons-material/Groups';
import PersonIcon from '@mui/icons-material/Person';
import AssignmentIcon from '@mui/icons-material/Assignment';
import SecurityIcon from '@mui/icons-material/Security';

// Default navigation entries. Consumers can override any of these via props.
// `roles` = role-based visibility. `privileges` = privilege-based visibility
// (checked against the user's effective privileges). An item shows when either
// matches.
export const DEFAULT_NAV_ITEMS = [
  { id: 'board', label: 'Board', path: '/', icon: SpaceDashboardIcon, roles: ['admin'], privileges: ['viewAllBoards'] },
  { id: 'my-tasks', label: 'My Tasks', path: '/my-tasks', icon: TaskAltIcon },
  { id: 'team', label: 'Teams', path: '/team', icon: GroupsIcon },
  { id: 'users', label: 'Users', path: '/admin/users', icon: PersonIcon, roles: ['admin'], privileges: ['createUsers'] },
  { id: 'audit-logs', label: 'Audit Log', path: '/admin/audit-logs', icon: AssignmentIcon, roles: ['admin'], privileges: ['viewAllBoards'] },
  { id: 'privileges', label: 'Privileges', path: '/admin/privileges', icon: SecurityIcon, roles: ['admin'], privileges: ['createUsers', 'createTeams'] },
];

export const DEFAULT_USER = {
  name: 'Devin Vance',
  role: 'Admin',
  initials: 'DV',
};
