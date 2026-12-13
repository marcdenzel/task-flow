export function taskMatchesQuery(task, query) {
  const needle = String(query || '').trim().toLowerCase();
  if (!needle) return true;

  return [task?.taskTitle, task?.taskDescription, task?.category?.name].some(
    (value) => String(value || '').toLowerCase().includes(needle),
  );
}

export function filterTasksByQuery(tasks, query) {
  if (!String(query || '').trim()) return tasks;
  return tasks.filter((task) => taskMatchesQuery(task, query));
}
