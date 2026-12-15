import dayjs from "dayjs";

export const TASK_STATUSES = ["to-do", "in-progress", "done"];

// How far ahead a deadline counts as "critical" or "warning".
export const CRITICAL_DAYS = 1;
export const WARNING_DAYS = 3;

export function isDone(status) {
  return status === "done";
}

export function isRemaining(status) {
  return status !== "done";
}

export function isReviewed(task) {
  return Boolean(task?.reviewed);
}

export function isFinished(task) {
  return task?.status === "done" && isReviewed(task);
}

export function isToReview(task) {
  return task?.status === "done" && !isReviewed(task);
}

export function daysRemaining(deadline) {
  if (!deadline) return null;
  const due = dayjs(deadline).startOf("day");
  const today = dayjs().startOf("day");
  return due.diff(today, "day");
}

export function isCritical(deadline) {
  const days = daysRemaining(deadline);
  return days !== null && days <= CRITICAL_DAYS && days >= 0;
}

export function isWarning(deadline) {
  const days = daysRemaining(deadline);
  return days !== null && days > CRITICAL_DAYS && days <= WARNING_DAYS;
}

export function computeTaskStats(tasks) {
  const finished = tasks.filter((t) => isFinished(t)).length;
  const toReview = tasks.filter((t) => isToReview(t)).length;
  const remaining = tasks.filter((t) => isRemaining(t.status)).length;
  const critical = tasks.filter((t) => !isFinished(t) && isCritical(t.deadline)).length;
  const warning = tasks.filter((t) => !isFinished(t) && isWarning(t.deadline)).length;

  return { finished, toReview, remaining, critical, warning, total: tasks.length };
}
