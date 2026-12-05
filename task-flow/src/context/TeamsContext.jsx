/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { teamApi } from "../services/api.js";
import { useAuth } from "../auth/AuthContext.jsx";

const TeamsContext = createContext(null);

export function TeamsProvider({ children }) {
  const { status } = useAuth();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const refreshTeams = useCallback(async () => {
    if (status !== "authenticated") return [];

    setLoading(true);
    setError("");

    try {
      const { data } = await teamApi.getAllTeams();
      const next = Array.isArray(data) ? data : [];
      setTeams(next);
      return next;
    } catch (err) {
      setError(err?.response?.data?.message || "Could not load teams");
      return [];
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    if (status !== "authenticated") return;

    const bootstrap = async () => {
      await refreshTeams();
    };

    void bootstrap();
  }, [status, refreshTeams]);

  const value = useMemo(
    () => ({ teams, loading, error, refreshTeams }),
    [teams, loading, error, refreshTeams],
  );

  return <TeamsContext.Provider value={value}>{children}</TeamsContext.Provider>;
}

export function useTeams() {
  const ctx = useContext(TeamsContext);
  if (!ctx) {
    throw new Error("useTeams must be used inside TeamsProvider");
  }
  return ctx;
}
