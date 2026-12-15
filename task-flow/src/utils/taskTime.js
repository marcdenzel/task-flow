import dayjs from 'dayjs';

export const TASK_STATUSES = ['to-do', 'in-progress', 'done'];

export const TASK_STATUS_LABELS = {
  'to-do': 'To Do',
  'in-progress': 'In Progress',
  done: 'Done',
};

export const TASK_STATUS_COLORS = {
  'to-do': 'primary',
  'in-progress': 'warning',
  done: 'success',
};

export const TASK_REVIEW_LABEL = 'To Review';
export const TASK_REVIEW_COLOR = 'info';

export function formatTaskDate(value) {
  if (!value) return '—';
  return dayjs(value).format('MMM D, YYYY · h:mm A');
}

export function formatTaskDateShort(value) {
  if (!value) return '—';
  return dayjs(value).format('MMM D');
}

export function formatDuration(ms) {
  const totalMinutes = Math.max(0, Math.floor(Number(ms || 0) / 60000));

  if (totalMinutes < 1) return '< 1m';

  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) {
    return hours > 0 ? `${days}d ${hours}h` : `${days}d`;
  }

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  return `${minutes}m`;
}

export function getCurrentStatusDuration(task, now = Date.now()) {
  const checkpoints = task?.checkpoints || [];
  const last = checkpoints[checkpoints.length - 1];
  const startedAt = last?.changedAt || task?.startDate;

  if (!startedAt) return 0;

  return Math.max(0, now - new Date(startedAt).getTime());
}
