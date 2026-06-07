import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Grid, Card, CardContent, Typography, Box, CircularProgress
} from '@mui/material';
import PeopleIcon     from '@mui/icons-material/People';
import EventNoteIcon  from '@mui/icons-material/EventNote';
import HourglassIcon  from '@mui/icons-material/HourglassEmpty';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const StatCard = ({ title, value, icon, color }) => (
  <Card sx={{ borderRadius: 3, boxShadow: 2 }}>
    <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: `${color}.light`, color: `${color}.main` }}>
        {icon}
      </Box>
      <Box>
        <Typography variant="h5" fontWeight="bold">{value}</Typography>
        <Typography variant="body2" color="text.secondary">{title}</Typography>
      </Box>
    </CardContent>
  </Card>
);

export default function AdminDashboard() {
  const { API } = useAuth();
  const [users,  setUsers]  = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [u, l] = await Promise.all([
          API.get('/users'),
          API.get('/leaves'),
        ]);
        setUsers(u.data);
        setLeaves(l.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [API]);

  if (loading) return <CircularProgress sx={{ m: 4 }} />;

  const pending         = leaves.filter(l => l.status === 'pending').length;
  const awaitingAdmin   = leaves.filter(l => l.status === 'manager_approved').length;
  const approved        = leaves.filter(l => l.status === 'approved').length;
  const rejected        = leaves.filter(l => l.status === 'rejected').length;
  const managers        = users.filter(u => u.role === 'manager').length;
  const employees       = users.filter(u => u.role === 'employee').length;

  // Leave type breakdown for chart
  const leaveTypeData = ['casual', 'sick', 'annual'].map(type => ({
    type: type.charAt(0).toUpperCase() + type.slice(1),
    count: leaves.filter(l => l.leaveType === type).length,
  }));

  return (
    <Box>
      <Typography variant="h5" fontWeight="bold" mb={3}>Admin Dashboard</Typography>

      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Staff"     value={users.length}  icon={<PeopleIcon />}      color="primary" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Managers"        value={managers}      icon={<PeopleIcon />}      color="info"    />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Employees"       value={employees}     icon={<PeopleIcon />}      color="success" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Leaves"    value={leaves.length} icon={<EventNoteIcon />}   color="info"    />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Pending"         value={pending}       icon={<HourglassIcon />}   color="warning" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Awaiting HR"     value={awaitingAdmin} icon={<HourglassIcon />}   color="warning" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Approved"        value={approved}      icon={<CheckCircleIcon />} color="success" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Rejected"        value={rejected}      icon={<CheckCircleIcon />} color="error"   />
        </Grid>
      </Grid>

      {/* Chart */}
      <Card sx={{ p: 2, borderRadius: 3, boxShadow: 2 }}>
        <Typography variant="h6" mb={2}>Leave Requests by Type</Typography>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={leaveTypeData}>
            <XAxis dataKey="type" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend />
            <Bar dataKey="count" fill="#1976d2" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </Box>
  );
}
