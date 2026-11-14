import AddRoundedIcon from '@mui/icons-material/AddRounded';
import CheckBoxOutlinedIcon from '@mui/icons-material/CheckBoxOutlined';
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import PeopleAltRoundedIcon from '@mui/icons-material/PeopleAltRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import { DRAWER_WIDTH, HEADER_HEIGHT } from '../theme.js';

// Placeholder data — replace with real data while wiring routing/API.
const NAV_ITEMS = [
  { id: 'board', label: 'Board', icon: GridViewRoundedIcon, current: true },
  { id: 'tasks', label: 'My Tasks', icon: CheckBoxOutlinedIcon },
  { id: 'team', label: 'Team', icon: PeopleAltRoundedIcon },
];

const TEAMS = [
  { name: 'Frontend Engineering', color: 'custom.teamFrontend' },
  { name: 'Backend Engineering', color: 'custom.teamBackend' },
  { name: 'QA Engineering', color: 'custom.teamQA' },
];

const ONLINE_ENGINEERS = [
  { name: 'Alex Lin', role: 'Staff', initials: 'AL' },
  { name: 'Sarah Kim', role: 'Senior', initials: 'SK' },
  { name: 'Marcus Davis', role: 'Dev', initials: 'MD' },
  { name: 'Elena Rostova', role: 'Lead', initials: 'EJ' },
];

const sectionHeadingSx = {
  fontSize: 10.5,
  fontWeight: 600,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'text.secondary',
};

function SectionHeading({ children, trailing }) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        pl: 2,
        pr: 1.5,
        pt: 2.5,
        pb: 0.5,
      }}
    >
      <Typography sx={sectionHeadingSx}>{children}</Typography>
      {trailing}
    </Box>
  );
}

function SidePanel({ mobileOpen, onClose, onTransitionEnd }) {
  const drawerContent = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minHeight: 0,
        bgcolor: 'custom.sidebar',
      }}
    >
      {/* Brand */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          height: HEADER_HEIGHT,
          px: 2,
          flexShrink: 0,
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Typography
          translate="no"
          sx={{
            fontSize: 17,
            fontWeight: 700,
            letterSpacing: '-0.02em',
            lineHeight: 1,
            color: 'text.primary',
          }}
        >
          TaskFlow
        </Typography>
        <Box
          component="span"
          sx={{
            fontFamily: 'ui-monospace, SFMono-Regular, Consolas, "Liberation Mono", monospace',
            fontSize: 10,
            lineHeight: '16px',
            color: 'custom.versionText',
            bgcolor: 'custom.versionBg',
            px: 0.75,
            borderRadius: 0.75,
          }}
        >
          v1.4
        </Box>
      </Box>

      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', pb: 1 }}>
        {/* Primary navigation */}
        <List disablePadding sx={{ px: 1, pt: 1 }}>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <ListItem disablePadding key={item.id}>
                <ListItemButton
                  selected={Boolean(item.current)}
                  aria-current={item.current ? 'page' : undefined}
                  sx={{
                    minHeight: 34,
                    px: 1,
                    py: 0.5,
                    borderRadius: 1,
                    gap: 1,
                    color: item.current ? 'custom.activeText' : 'text.secondary',
                    '&:hover': { bgcolor: 'custom.hover' },
                    '&.Mui-selected': { bgcolor: 'custom.activeBg', color: 'custom.activeText' },
                    '&.Mui-selected:hover': { bgcolor: 'custom.activeBg' },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 0, color: 'inherit' }}>
                    <Icon sx={{ fontSize: 18 }} />
                  </ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    slotProps={{
                      primary: { sx: { fontSize: 13, fontWeight: item.current ? 600 : 500 } },
                    }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>

        {/* Teams */}
        <SectionHeading
          trailing={
            <IconButton aria-label="Add team" sx={{ width: 22, height: 22, color: 'text.secondary' }}>
              <AddRoundedIcon sx={{ fontSize: 15 }} />
            </IconButton>
          }
        >
          Teams
        </SectionHeading>
        <List disablePadding sx={{ px: 1 }}>
          {TEAMS.map((team) => (
            <ListItem disablePadding key={team.name}>
              <ListItemButton
                sx={{
                  minHeight: 30,
                  px: 1,
                  py: 0.25,
                  borderRadius: 1,
                  gap: 1,
                  color: 'text.secondary',
                  '&:hover': { bgcolor: 'custom.hover' },
                }}
              >
                <Box
                  sx={{
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    bgcolor: team.color,
                    flexShrink: 0,
                  }}
                />
                <Typography
                  sx={{
                    fontSize: 12.5,
                    fontWeight: 500,
                    color: 'custom.nameText',
                    minWidth: 0,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {team.name}
                </Typography>
              </ListItemButton>
            </ListItem>
          ))}
        </List>

        {/* Online engineers */}
        <SectionHeading
          trailing={
            <Typography
              sx={{
                fontSize: 10.5,
                fontWeight: 500,
                color: 'text.secondary',
                fontVariantNumeric: 'tabular-nums',
                pr: 0.5,
              }}
            >
              {ONLINE_ENGINEERS.length}
            </Typography>
          }
        >
          Online Engineers
        </SectionHeading>
        <List disablePadding sx={{ px: 1 }}>
          {ONLINE_ENGINEERS.map((person) => (
            <ListItem disablePadding key={person.name} sx={{ display: 'block' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 1, py: 0.5 }}>
                <Box sx={{ position: 'relative', flexShrink: 0 }}>
                  <Avatar
                    sx={{
                      width: 26,
                      height: 26,
                      fontSize: 10,
                      fontWeight: 600,
                      bgcolor: 'custom.avatarSoft',
                      color: 'custom.avatarSoftText',
                    }}
                  >
                    {person.initials}
                  </Avatar>
                  <Box
                    sx={{
                      position: 'absolute',
                      right: -1,
                      bottom: -1,
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      bgcolor: 'custom.online',
                      border: '2px solid',
                      borderColor: 'custom.sidebar',
                    }}
                  />
                </Box>
                <Typography
                  sx={{
                    flex: 1,
                    minWidth: 0,
                    fontSize: 12.5,
                    fontWeight: 500,
                    color: 'custom.nameText',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {person.name}
                </Typography>
                <Typography
                  sx={{ fontSize: 10, fontWeight: 500, color: 'text.secondary', flexShrink: 0 }}
                >
                  {person.role}
                </Typography>
              </Box>
            </ListItem>
          ))}
        </List>
      </Box>

      {/* Footer */}
      <Box sx={{ flexShrink: 0 }}>
        <Divider />
        <List disablePadding sx={{ p: 1 }}>
          <ListItem disablePadding>
            <ListItemButton
              sx={{
                minHeight: 34,
                px: 1,
                py: 0.5,
                borderRadius: 1,
                gap: 1,
                color: 'text.secondary',
                '&:hover': { bgcolor: 'custom.hover' },
              }}
            >
              <SettingsRoundedIcon sx={{ fontSize: 18 }} />
              <Typography sx={{ fontSize: 13, fontWeight: 500 }}>Settings</Typography>
            </ListItemButton>
          </ListItem>
        </List>

        <Box sx={{ px: 1, pb: 1 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              px: 1,
              py: 0.75,
              bgcolor: 'custom.userCard',
              borderRadius: 1,
            }}
          >
            <Avatar sx={{ width: 28, height: 28, bgcolor: 'custom.avatar', color: '#FFFFFF' }}>
              <PersonRoundedIcon sx={{ fontSize: 17 }} />
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                sx={{
                  fontSize: 12,
                  fontWeight: 600,
                  lineHeight: 1.3,
                  color: 'text.primary',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                Devin Vance
              </Typography>
              <Typography sx={{ fontSize: 10, lineHeight: 1.3, color: 'text.secondary' }}>
                Admin
              </Typography>
            </Box>
            <IconButton
              aria-label="Sign out"
              size="small"
              sx={{ width: 28, height: 28, color: 'text.secondary' }}
            >
              <LogoutRoundedIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Box>
        </Box>
      </Box>
    </Box>
  );

  const paperSx = {
    width: DRAWER_WIDTH,
    boxSizing: 'border-box',
    bgcolor: 'custom.sidebar',
    backgroundImage: 'none',
    borderRight: '1px solid',
    borderColor: 'divider',
    overscrollBehavior: 'contain',
  };

  return (
    <Box
      component="nav"
      aria-label="Primary"
      sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}
    >
      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        onTransitionEnd={onTransitionEnd}
        slotProps={{ root: { keepMounted: true }, paper: { sx: paperSx } }}
        sx={{ display: { xs: 'block', md: 'none' } }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop drawer */}
      <Drawer
        variant="permanent"
        open
        slotProps={{ paper: { sx: paperSx } }}
        sx={{ display: { xs: 'none', md: 'block' } }}
      >
        {drawerContent}
      </Drawer>
    </Box>
  );
}

export default SidePanel;
