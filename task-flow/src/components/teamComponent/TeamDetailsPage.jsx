import { useMemo } from "react";
import { useParams, useNavigate } from "react-router";

import {
  Alert,
  Box,
  Button,
  Chip,
  Link,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";

import { useTeams } from "../../context/TeamsContext.jsx";
import { formatRole, roleColor } from "../../utils/formatRole.js";

export default function TeamDetailsPage() {
  const { teamId } = useParams();
  const navigate = useNavigate();
  const { teams, loading: teamsLoading } = useTeams();

  const team = teams.find(
    (t) => String(t._id || t.id) === String(teamId),
  );

  const leader = useMemo(() => team?.leader || {}, [team]);
  const leaderId = useMemo(() => String(leader?._id || leader?.id || ""), [leader]);
  const members = Array.isArray(team?.members) ? team.members : [];
  const dedupedMembers = members.filter(
    (m) => m && String(m._id || m.id) !== leaderId,
  );

  const rows = useMemo(() => {
    const list = [];
    if (leaderId) {
      list.push({ ...leader, isLeader: true });
    }
    for (const m of dedupedMembers) {
      list.push({ ...m, isLeader: false });
    }
    return list.sort((a, b) =>
      (a.username || "").localeCompare(b.username || "", undefined, {
        sensitivity: "base",
      }),
    );
  }, [leader, leaderId, dedupedMembers]);

  if (teamsLoading) {
    return (
      <Box sx={{ display: "grid", placeItems: "center", minHeight: 360 }}>
        <Typography variant="body2" color="text.secondary">
          Loading team…
        </Typography>
      </Box>
    );
  }

  if (!team) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: 360,
          gap: 1.5,
          px: 3,
          textAlign: "center",
        }}
      >
        <Alert severity="error">
          Team not found.
        </Alert>
        <Button
          variant="outlined"
          onClick={() => navigate("/team")}
          sx={{ px: 2 }}
        >
          Back to teams
        </Button>
      </Box>
    );
  }

  const memberCount = dedupedMembers.length + (leaderId ? 1 : 0);
  const isAvailable = team?.isAvailable !== false;

  return (
    <Box
      sx={{
        width: "100%",
        maxWidth: 1000,
        mx: "auto",
        px: { xs: 1.5, sm: 2 },
        py: { xs: 2, sm: 3 },
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        sx={{
          alignItems: "center",
          justifyContent: "space-between",
          mb: 2,
          gap: 1.5,
          flexWrap: "wrap",
        }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
            Teams
          </Typography>
          <Typography
            variant="h5"
            component="h2"
            sx={{ fontWeight: 700 }}
          >
            {team.name}
          </Typography>
        </Box>
        <Link
          component="button"
          variant="body2"
          color="inherit"
          onClick={() => navigate("/team")}
          sx={{ px: 1, textDecoration: "none" }}
        >
          ← Back to teams
        </Link>
      </Stack>

      <Stack direction="row" spacing={2} sx={{ mb: 2, flexWrap: "wrap" }}>
        <Paper variant="outlined" sx={{ p: 2, borderRadius: 3, minWidth: 180 }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
            <Typography variant="caption" color="text.secondary">
              Department
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {team.department || "Unassigned"}
            </Typography>
          </Box>
        </Paper>
        <Paper variant="outlined" sx={{ p: 2, borderRadius: 3, minWidth: 180 }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
            <Typography variant="caption" color="text.secondary">
              Availability
            </Typography>
            <Chip
              size="small"
              label={isAvailable ? "Available" : "Unavailable"}
              color={isAvailable ? "success" : "default"}
              sx={{ fontSize: 11 }}
            />
          </Box>
        </Paper>
        <Paper variant="outlined" sx={{ p: 2, borderRadius: 3, minWidth: 180 }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
            <Typography variant="caption" color="text.secondary">
              Team Leader
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {leader.username || "—"}
            </Typography>
          </Box>
        </Paper>
        <Paper variant="outlined" sx={{ p: 2, borderRadius: 3, minWidth: 180 }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
            <Typography variant="caption" color="text.secondary">
              Members
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {memberCount}
            </Typography>
          </Box>
        </Paper>
      </Stack>

      <Paper
        variant="outlined"
        sx={{ borderRadius: 3, overflow: "hidden", my: 2 }}
      >
        <TableContainer sx={{ overflowX: "auto" }}>
          <Table size="small" sx={{ minWidth: 560 }}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>
                  Member
                </TableCell>
                <TableCell sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>
                  Role
                </TableCell>
                <TableCell sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>
                  Department
                </TableCell>
                <TableCell sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>
                  Status
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      No members assigned yet.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((m) => (
                  <TableRow
                    key={`${team._id || team.id}-${m._id || m.id}`}
                    hover
                  >
                    <TableCell sx={{ fontWeight: 600, minWidth: 0 }}>
                      {m.username}
                      {m.isLeader && (
                        <Chip
                          size="small"
                          label="Leader"
                          color="default"
                          sx={{ ml: 0.5, fontSize: 10, fontWeight: 700 }}
                        />
                      )}
                    </TableCell>
                    <TableCell sx={{ minWidth: 0 }}>
                      <Chip
                        size="small"
                        label={formatRole(m.role)}
                        color={roleColor(m.role)}
                        sx={{
                          textTransform: "capitalize",
                          fontSize: 11.5,
                        }}
                      />
                    </TableCell>
                    <TableCell sx={{ minWidth: 0 }}>
                      {m.department || "Unassigned"}
                    </TableCell>
                    <TableCell sx={{ minWidth: 0 }}>
                      <Chip
                        size="small"
                        label={
                          (m.status || "employed")
                            .charAt(0)
                            .toUpperCase() +
                          (m.status || "employed").slice(1)
                        }
                        color={
                          (m.status || "employed") === "resigned"
                            ? "default"
                            : "success"
                        }
                        sx={{ textTransform: "none", fontSize: 11.5 }}
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}
