import { useCallback, useEffect, useMemo, useState } from 'react';

import { useAuth } from '../auth/AuthContext.jsx';
import { taskApi } from '../services/api.js';

function ownerIdOf(task) {
  const owner = task?.owner;
  return String(owner?._id || owner || '');
}

export function useTasks({ mine = false } = {}) {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try {
      const { data } = await taskApi.getAllTasks();
      setError('');
      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not load tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const bootstrap = async () => {
      await refresh();
    };
    void bootstrap();
  }, [refresh]);

  const visibleTasks = useMemo(() => {
    if (!mine) return tasks;

    const currentId = String(user?.id || user?._id || '');
    if (!currentId) return [];

    return tasks.filter((task) => ownerIdOf(task) === currentId);
  }, [mine, tasks, user]);

  return { tasks: visibleTasks, setTasks, loading, error, refresh };
}
