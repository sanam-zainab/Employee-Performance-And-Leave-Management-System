import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Grid, Card, CardContent, Typography, Box, Chip, Button, CircularProgress, Alert
} from '@mui/material';
import PeopleIcon    from '@mui/icons-material/People';
import HourglassIcon from '@mui/icons-material/HourglassEmpty';

export default function ManagerDashboard() {
  const { user, API } = useAuth();
  const [team,    setTeam]    = useState([]);
  const [leaves,  setLeaves]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg,     setMsg]     = useState('');

  const fetchData = async () => {
    try {
      const [t, l] = await Promise.all([API.get('/users'), API.get('/leaves')]);
      setTeam(t.data);
      setLeaves(l.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleReview = async (id, action) => {
    try {
      await API.put(`/leaves/${id}/manager-review`, { action, comment: '' });
      setMsg(`Leave ${action}d successfully`);
      fetchData();
    } catch (e) {
      setMsg(e.response?.data?.message || 'Error');
    }
  };

  if (loading) return <CircularProgress sx={{ m: 4 }} />;

  const pending = leaves.filter(l => l.status === 'pending');

  return (
    <Box>
      <Typography variant="h5" fontWeight="bold" mb={3}>
        Manager Dashboard — {user?.name}
      </Typography>

      {msg && <Alert severity="info" onClose={() => setMsg('')} sx={{ mb: 2 }}>{msg}</Alert>}

      {/* Stats */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6}>
          <Card sx={{ borderRadius: 3, boxShadow: 2 }}>
            <CardContent sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'primary.light', color: 'primary.main' }}>
                <PeopleIcon />
              </Box>
              <Box>
                <Typography variant="h5" fontWeight="bold">{team.length}</Typography>
                <Typography variant="body2" color="text.secondary">Team Members</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Card sx={{ borderRadius: 3, boxShadow: 2 }}>
            <CardContent sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'warning.light', color: 'warning.main' }}>
                <HourglassIcon />
              </Box>
              <Box>
                <Typography variant="h5" fontWeight="bold">{pending.length}</Typography>
                <Typography variant="body2" color="text.secondary">Pending Approvals</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Pending leaves to action */}
      <Typography variant="h6" mb={2}>Pending Leave Requests</Typography>
      {pending.length === 0 ? (
        <Typography color="text.secondary">No pending requests 🎉</Typography>
      ) : (
        pending.map(leave => (
          <Card key={leave._id} sx={{ mb: 2, borderRadius: 2, boxShadow: 1 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
                <Box>
                  <Typography fontWeight="bold">{leave.employee?.name}</Typography>
                  <Typography variant="body2" color="text.secondary" textTransform="capitalize">
                    {leave.leaveType} leave · {leave.totalDays} days
                  </Typography>
                  <Typography variant="caption">
                    {new Date(leave.startDate).toLocaleDateString()} → {new Date(leave.endDate).toLocaleDateString()}
                  </Typography>
                  <Typography variant="body2" mt={0.5}>{leave.reason}</Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                  <Button
                    variant="contained" color="success" size="small"
                    onClick={() => handleReview(leave._id, 'approve')}
                  >
                    Approve
                  </Button>
                  <Button
                    variant="outlined" color="error" size="small"
                    onClick={() => handleReview(leave._id, 'reject')}
                  >
                    Reject
                  </Button>
                </Box>
              </Box>
            </CardContent>
          </Card>
        ))
      )}
    </Box>
  );
}
