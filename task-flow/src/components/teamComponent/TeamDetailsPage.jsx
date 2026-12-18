import { useMemo } from "react";
import { useParams, useNavigate } from "react-router";

import {
  Alert,
  Box,
  Button,
  Chip,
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
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import StatStrip from '../StatStrip.jsx';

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
        <Typography
          variant="h5"
          component="h2"
          sx={{ fontWeight: 600 }}
        >
          {team.name}
        </Typography>
        <Button
          variant="outlined"
          size="small"
          startIcon={<ArrowBackIcon fontSize="small" />}
          onClick={() => navigate("/team")}
        >
          Back to teams
        </Button>
      </Stack>

      <StatStrip
        sx={{ mb: 2 }}
        items={[
          { label: 'Department', value: team.department || 'Unassigned' },
          {
            label: 'Availability',
            value: (
              <Chip
                size="small"
                label={isAvailable ? 'Available' : 'Unavailable'}
                color={isAvailable ? 'success' : 'default'}
              />
            ),
          },
          { label: 'Team Leader', value: leader.username || '—' },
          { label: 'Members', value: memberCount },
        ]}
      />

      <Paper
        variant="outlined"
        sx={{ overflow: "hidden", my: 2 }}
      >
        <TableContainer sx={{ overflowX: "auto" }}>
          <Table size="small" sx={{ minWidth: 560 }}>
            <TableHead>
              <TableRow>
                <TableCell>Member</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Department</TableCell>
                <TableCell>Status</TableCell>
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
