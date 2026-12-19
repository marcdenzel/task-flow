import dayjs from "dayjs";

export const TASK_STATUSES = ["to-do", "in-progress", "done"];

// How far ahead a deadline counts as "critical" or "warning".
export const CRITICAL_DAYS = 1;
export const WARNING_DAYS = 3;

export function isDone(status, doneKey = "done") {
  return status === doneKey;
}

export function isRemaining(status, doneKey = "done") {
  return status !== doneKey;
}

export function isReviewed(task) {
  return Boolean(task?.reviewed);
}

export function isFinished(task, doneKey = "done") {
  return isDone(task?.status, doneKey) && isReviewed(task);
}

export function isToReview(task, doneKey = "done") {
  return isDone(task?.status, doneKey) && !isReviewed(task);
}

export function daysRemaining(deadline) {
  if (!deadline) return null;
  const due = dayjs(deadline).startOf("day");
  const today = dayjs().startOf("day");
  return due.diff(today, "day");
}

export function isCritical(deadline) {
  const days = daysRemaining(deadline);
  return days !== null && days <= CRITICAL_DAYS;
}

export function isWarning(deadline) {
  const days = daysRemaining(deadline);
  return days !== null && days > CRITICAL_DAYS && days <= WARNING_DAYS;
}

export function computeTaskStats(tasks, doneKey = "done") {
  const finished = tasks.filter((t) => isFinished(t, doneKey)).length;
  const toReview = tasks.filter((t) => isToReview(t, doneKey)).length;
  const remaining = tasks.filter((t) => isRemaining(t.status, doneKey)).length;
  const critical = tasks.filter(
    (t) => !isFinished(t, doneKey) && isCritical(t.deadline),
  ).length;
  const warning = tasks.filter(
    (t) => !isFinished(t, doneKey) && isWarning(t.deadline),
  ).length;

  return { finished, toReview, remaining, critical, warning, total: tasks.length };
}
