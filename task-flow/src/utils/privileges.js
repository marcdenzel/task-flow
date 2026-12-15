// Keep in sync with backend/utils/permissions.js role defaults.

export const PRIVILEGE_KEYS = [
  "viewAllBoards",
  "viewAllTeams",
  "createTeams",
  "createUsers",
  "markTaskDone",
  "reviewTasks",
];

export const ROLE_DEFAULT_PRIVILEGES = {
  admin: {
    viewAllBoards: true,
    viewAllTeams: true,
    createTeams: true,
    createUsers: true,
    markTaskDone: true,
  },
  supervisor: {
    viewAllBoards: false,
    viewAllTeams: false,
    createTeams: true,
    createUsers: true,
    markTaskDone: true,
    reviewTasks: true,
  },
  team_leader: {
    viewAllBoards: false,
    viewAllTeams: false,
    createTeams: false,
    createUsers: false,
    markTaskDone: true,
    reviewTasks: true,
  },
  engineer: {
    viewAllBoards: false,
    viewAllTeams: false,
    createTeams: false,
    createUsers: false,
    markTaskDone: false,
    reviewTasks: false,
  },
};

export function defaultPrivilegesForRole(role) {
  return {
    ...(ROLE_DEFAULT_PRIVILEGES[role] || ROLE_DEFAULT_PRIVILEGES.engineer),
  };
}

export function effectivePrivileges(user) {
  const result = defaultPrivilegesForRole(user?.role);
  const stored = user?.privileges || {};

  // Admin always keeps every privilege regardless of stored overrides.
  if (user?.role !== "admin") {
    for (const key of PRIVILEGE_KEYS) {
      if (typeof stored[key] === "boolean") {
        result[key] = stored[key];
      }
    }
  }

  return result;
}

export function canViewAllBoards(user) {
  return user?.role === "admin" || Boolean(effectivePrivileges(user).viewAllBoards);
}

export function canCreateTeams(user) {
  return user?.role === "admin" || Boolean(effectivePrivileges(user).createTeams);
}

export function canCreateUsers(user) {
  return user?.role === "admin" || Boolean(effectivePrivileges(user).createUsers);
}

export function canMarkTaskFinished(user) {
  return user?.role === "admin" || Boolean(effectivePrivileges(user).markTaskDone);
}

export function canReviewTasks(user) {
  return user?.role === "admin" || Boolean(effectivePrivileges(user).reviewTasks);
}

export function canViewAllTeams(user) {
  return user?.role === "admin" || Boolean(effectivePrivileges(user).viewAllTeams);
}
