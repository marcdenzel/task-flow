const ROLE_LABELS = {
  admin: "Admin",
  engineer: "Engineer",
  team_leader: "Team Leader",
  supervisor: "Supervisor",
};

const ROLE_RANK = {
  admin: 0,
  team_leader: 1,
  supervisor: 2,
  engineer: 3,
};

// Role color hierarchy — highest rank gets the strongest color.
const ROLE_COLORS = {
  admin: 'error',
  supervisor: 'warning',
  team_leader: 'secondary',
  engineer: 'info',
};

export function roleColor(role) {
  return ROLE_COLORS[role] || 'default';
}

export function formatRole(role) {
  if (!role) return "";

  if (ROLE_LABELS[role]) return ROLE_LABELS[role];

  return String(role)
    .replace(/[_-]+/g, " ")
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function roleRank(role) {
  return ROLE_RANK[role] ?? 99;
}
