import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Grid, Card, CardContent, Typography, Box, Chip, CircularProgress
} from '@mui/material';
import BeachAccessIcon from '@mui/icons-material/BeachAccess';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import LuggageIcon from '@mui/icons-material/Luggage';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const BalanceCard = ({ label, days, icon, color }) => (
  <Card sx={{ borderRadius: 3, boxShadow: 2, textAlign: 'center' }}>
    <CardContent>
      <Box sx={{ fontSize: 40, color: `${color}.main` }}>{icon}</Box>
      <Typography variant="h4" fontWeight="bold">{days}</Typography>
      <Typography variant="body2" color="text.secondary">{label} days left</Typography>
    </CardContent>
  </Card>
);

const statusColor = {
  pending:          'warning',
  manager_approved: 'info',
  approved:         'success',
  rejected:         'error',
};

export default function EmployeeDashboard() {
  const { user, API } = useAuth();
  const [leaves, setLeaves]     = useState([]);
  const [reviews, setReviews]   = useState([]);
  const [attendance, setAttendance] = useState(null);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    const now = new Date();
    Promise.all([
      API.get('/leaves'),
      API.get('/reviews'),
      API.get('/attendance/summary', { params: { month: now.getMonth() + 1, year: now.getFullYear() } }),
    ]).then(([l, r, a]) => {
      setLeaves(l.data);
      setReviews(r.data);
      setAttendance(a.data);
    }).finally(() => setLoading(false));
  }, [API]);

  if (loading) return <CircularProgress sx={{ m: 4 }} />;

  const balance = user?.leaveBalance || { casual: 0, sick: 0, annual: 0 };

  return (
    <Box>
      <Typography variant="h5" fontWeight="bold" mb={1}>
        Welcome, {user?.name} 👋
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        {user?.designation} · {user?.department}
      </Typography>

      {/* Leave balance */}
      <Typography variant="h6" mb={2}>Leave Balance</Typography>
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={4}>
          <BalanceCard label="Casual"  days={balance.casual}  icon={<BeachAccessIcon fontSize="inherit" />}    color="primary" />
        </Grid>
        <Grid item xs={12} sm={4}>
          <BalanceCard label="Sick"    days={balance.sick}    icon={<LocalHospitalIcon fontSize="inherit" />}  color="error"   />
        </Grid>
        <Grid item xs={12} sm={4}>
          <BalanceCard label="Annual"  days={balance.annual}  icon={<LuggageIcon fontSize="inherit" />}        color="success" />
        </Grid>
      </Grid>

      {/* Attendance & performance summary */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={4}>
          <Card sx={{ borderRadius: 3, boxShadow: 2, textAlign: 'center', p: 2 }}>
            <Typography variant="h4" fontWeight="bold" color="success.main">{attendance?.present ?? 0}</Typography>
            <Typography variant="body2" color="text.secondary">Days Present (this month)</Typography>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card sx={{ borderRadius: 3, boxShadow: 2, textAlign: 'center', p: 2 }}>
            <Typography variant="h4" fontWeight="bold" color="error.main">{attendance?.absent ?? 0}</Typography>
            <Typography variant="body2" color="text.secondary">Days Absent (this month)</Typography>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card sx={{ borderRadius: 3, boxShadow: 2, textAlign: 'center', p: 2 }}>
            <Typography variant="h4" fontWeight="bold" color="primary.main">
              {reviews.length > 0 ? reviews[0].overallScore : '—'}
            </Typography>
            <Typography variant="body2" color="text.secondary">Latest Review Score</Typography>
          </Card>
        </Grid>
      </Grid>

      {reviews.length > 0 && (
        <Card sx={{ p: 2, mb: 4, borderRadius: 3, boxShadow: 2 }}>
          <Typography variant="h6" mb={2}>My Performance Scores</Typography>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={reviews.slice(0, 5).map(r => ({ period: r.reviewPeriod, score: parseFloat(r.overallScore) }))}>
              <XAxis dataKey="period" />
              <YAxis domain={[0, 5]} />
              <Tooltip />
              <Bar dataKey="score" fill="#1565C0" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Recent leave requests */}
      <Typography variant="h6" mb={2}>My Recent Leaves</Typography>
      {leaves.length === 0 ? (
        <Typography color="text.secondary">No leave requests yet.</Typography>
      ) : (
        leaves.slice(0, 5).map(leave => (
          <Card key={leave._id} sx={{ mb: 1.5, borderRadius: 2, boxShadow: 1 }}>
            <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: '12px !important' }}>
              <Box>
                <Typography variant="body1" fontWeight="bold" textTransform="capitalize">
                  {leave.leaveType} Leave
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {new Date(leave.startDate).toLocaleDateString()} → {new Date(leave.endDate).toLocaleDateString()} ({leave.totalDays} days)
                </Typography>
              </Box>
              <Chip label={leave.status.replace('_', ' ')} color={statusColor[leave.status]} size="small" />
            </CardContent>
          </Card>
        ))
      )}
    </Box>
  );
}
