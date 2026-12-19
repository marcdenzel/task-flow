/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { columnApi } from "../services/api.js";
import { useAuth } from "../auth/AuthContext.jsx";

const ColumnsContext = createContext(null);

export function ColumnsProvider({ children }) {
  const { status, user } = useAuth();
  const [columns, setColumns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const refreshColumns = useCallback(async () => {
    if (status !== "authenticated") return [];

    setLoading(true);
    setError("");

    try {
      const { data } = await columnApi.getAll();
      const next = Array.isArray(data) ? data : [];
      next.sort((a, b) => (a.order || 0) - (b.order || 0));
      setColumns(next);
      return next;
    } catch (err) {
      setError(err?.response?.data?.message || "Could not load board columns");
      return [];
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    if (status !== "authenticated") return;

    const bootstrap = async () => {
      await refreshColumns();
    };

    void bootstrap();
  }, [status, refreshColumns]);

  const visibleColumns = useMemo(
    () => (status === "authenticated" ? columns : []),
    [status, columns],
  );

  // Derived values with legacy fallbacks when no columns are configured.
  const doneColumn = useMemo(
    () =>
      visibleColumns.find((c) => c.kind === "done") ||
      visibleColumns[visibleColumns.length - 1] ||
      null,
    [visibleColumns],
  );

  const firstColumn = useMemo(
    () => visibleColumns[0] || null,
    [visibleColumns],
  );

  const doneIndex = useMemo(
    () => (doneColumn ? visibleColumns.indexOf(doneColumn) : -1),
    [visibleColumns, doneColumn],
  );

  const beforeDoneColumn = useMemo(
    () =>
      doneIndex > 0
        ? visibleColumns[doneIndex - 1]
        : firstColumn ||
          visibleColumns[visibleColumns.length - 1] ||
          null,
    [visibleColumns, doneIndex, firstColumn],
  );

  const labels = useMemo(
    () => Object.fromEntries(visibleColumns.map((c) => [c.key, c.label])),
    [visibleColumns],
  );

  const colors = useMemo(() => {
    const map = {};
    visibleColumns.forEach((c, i) => {
      if (c.kind === "done") {
        map[c.key] = "success";
      } else if (i === 0) {
        map[c.key] = "primary";
      } else {
        map[c.key] = ["warning", "info", "secondary"][(i - 1) % 3];
      }
    });
    return map;
  }, [visibleColumns]);

  const doneKey = doneColumn?.key || "done";
  const doneLabel = doneColumn?.label || "Done";
  const firstKey = firstColumn?.key || "to-do";
  const firstLabel = firstColumn?.label || "To Do";
  const beforeDoneKey =
    beforeDoneColumn?.key || "in-progress";
  const beforeDoneLabel =
    beforeDoneColumn?.label || "In Progress";

  const canManage =
    user?.role === "admin" || user?.role === "supervisor";

  const createColumn = useCallback(
    async (label) => {
      await columnApi.create(label);
      await refreshColumns();
    },
    [refreshColumns],
  );

  const updateColumn = useCallback(
    async (id, label) => {
      await columnApi.update(id, label);
      await refreshColumns();
    },
    [refreshColumns],
  );

  const deleteColumn = useCallback(
    async (id) => {
      await columnApi.remove(id);
      await refreshColumns();
    },
    [refreshColumns],
  );

  const value = useMemo(
    () => ({
      columns: visibleColumns,
      loading: status === "authenticated" && loading,
      error: status === "authenticated" ? error : "",
      labels,
      colors,
      firstKey,
      firstLabel,
      doneKey,
      doneLabel,
      beforeDoneKey,
      beforeDoneLabel,
      canManage,
      refreshColumns,
      createColumn,
      updateColumn,
      deleteColumn,
    }),
    [
      visibleColumns,
      loading,
      error,
      status,
      labels,
      colors,
      firstKey,
      firstLabel,
      doneKey,
      doneLabel,
      beforeDoneKey,
      beforeDoneLabel,
      canManage,
      refreshColumns,
      createColumn,
      updateColumn,
      deleteColumn,
    ],
  );

  return <ColumnsContext.Provider value={value}>{children}</ColumnsContext.Provider>;
}

export function useColumns() {
  const ctx = useContext(ColumnsContext);
  if (!ctx) {
    throw new Error("useColumns must be used inside ColumnsProvider");
  }
  return ctx;
}
