/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useMemo, useState } from 'react';

const TaskSearchContext = createContext(null);

export function TaskSearchProvider({ children }) {
  const [query, setQuery] = useState('');

  const value = useMemo(() => ({ query, setQuery }), [query]);

  return (
    <TaskSearchContext.Provider value={value}>
      {children}
    </TaskSearchContext.Provider>
  );
}

export function useTaskSearch() {
  const ctx = useContext(TaskSearchContext);

  if (!ctx) {
    throw new Error('useTaskSearch must be used within TaskSearchProvider');
  }

  return ctx;
}
