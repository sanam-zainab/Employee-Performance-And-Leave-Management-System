import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Box, Typography, Button, Card, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Chip, Alert, CircularProgress, Grid, TextField, MenuItem
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip
} from 'recharts';

const statusOptions = ['present', 'absent', 'late', 'half-day'];
const statusColor = { present: 'success', absent: 'error', late: 'warning', 'half-day': 'info' };
const PIE_COLORS = ['#4caf50', '#f44336', '#ff9800', '#2196f3'];

export default function AttendancePage() {
  const { user, API } = useAuth();
  const [records, setRecords]     = useState([]);
  const [team, setTeam]           = useState([]);
  const [summary, setSummary]     = useState(null);
  const [loading, setLoading]     = useState(true);
  const [date, setDate]           = useState(new Date().toISOString().split('T')[0]);
  const [markings, setMarkings]   = useState({});
  const [msg, setMsg]             = useState('');
  const [error, setError]         = useState('');
  const [saving, setSaving]       = useState(false);

  const canMark = user.role === 'admin' || user.role === 'manager';
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  const fetchData = async () => {
    try {
      const [att, sum] = await Promise.all([
        API.get('/attendance', { params: { month, year } }),
        API.get('/attendance/summary', { params: { month, year } }),
      ]);
      setRecords(att.data);
      setSummary(sum.data);

      if (canMark) {
        const { data: users } = await API.get('/users');
        const teamMembers = user.role === 'admin'
          ? users.filter(u => u.role === 'employee' && u.isActive)
          : users.filter(u => u.role === 'employee' && u.isActive);
        setTeam(teamMembers);

        const initial = {};
        teamMembers.forEach(m => { initial[m._id] = 'present'; });
        setMarkings(initial);
      }
    } catch (e) {
      setError('Failed to load attendance');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleBulkSave = async () => {
    setSaving(true);
    setError('');
    try {
      const payload = {
        date,
        records: Object.entries(markings).map(([employeeId, status]) => ({ employeeId, status })),
      };
      await API.post('/attendance/bulk', payload);
      setMsg('Attendance saved successfully');
      fetchData();
    } catch (e) {
      setError(e.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const pieData = summary ? [
    { name: 'Present', value: summary.present },
    { name: 'Absent', value: summary.absent },
    { name: 'Late', value: summary.late },
    { name: 'Half Day', value: summary.halfDay },
  ].filter(d => d.value > 0) : [];

  if (loading) return <CircularProgress sx={{ m: 4 }} />;

  return (
    <Box>
      <Typography variant="h5" fontWeight="bold" mb={3}>Attendance Tracking</Typography>

      {msg && <Alert severity="success" onClose={() => setMsg('')} sx={{ mb: 2 }}>{msg}</Alert>}
      {error && <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2 }}>{error}</Alert>}

      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} md={4}>
          <Card sx={{ p: 2, borderRadius: 3, boxShadow: 2, textAlign: 'center' }}>
            <Typography variant="h4" fontWeight="bold" color="success.main">{summary?.present ?? 0}</Typography>
            <Typography variant="body2" color="text.secondary">Present this month</Typography>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ p: 2, borderRadius: 3, boxShadow: 2, textAlign: 'center' }}>
            <Typography variant="h4" fontWeight="bold" color="error.main">{summary?.absent ?? 0}</Typography>
            <Typography variant="body2" color="text.secondary">Absent this month</Typography>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ p: 2, borderRadius: 3, boxShadow: 2, textAlign: 'center' }}>
            <Typography variant="h4" fontWeight="bold" color="warning.main">{summary?.late ?? 0}</Typography>
            <Typography variant="body2" color="text.secondary">Late this month</Typography>
          </Card>
        </Grid>
      </Grid>

      {pieData.length > 0 && (
        <Card sx={{ p: 2, mb: 3, borderRadius: 3, boxShadow: 2 }}>
          <Typography variant="h6" mb={2}>Monthly Attendance Breakdown</Typography>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      )}

      {canMark && team.length > 0 && (
        <Card sx={{ p: 2, mb: 3, borderRadius: 3, boxShadow: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">Mark Attendance</Typography>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <TextField
                type="date" label="Date" value={date}
                onChange={(e) => setDate(e.target.value)}
                InputLabelProps={{ shrink: true }} size="small"
              />
              <Button variant="contained" startIcon={<SaveIcon />} onClick={handleBulkSave} disabled={saving}>
                {saving ? <CircularProgress size={22} /> : 'Save All'}
              </Button>
            </Box>
          </Box>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: 'grey.100' }}>
                  <TableCell><strong>Employee</strong></TableCell>
                  <TableCell><strong>Department</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {team.map(member => (
                  <TableRow key={member._id}>
                    <TableCell>{member.name}</TableCell>
                    <TableCell>{member.department || '—'}</TableCell>
                    <TableCell>
                      <TextField
                        select size="small" value={markings[member._id] || 'present'}
                        onChange={(e) => setMarkings({ ...markings, [member._id]: e.target.value })}
                        sx={{ minWidth: 130 }}
                      >
                        {statusOptions.map(s => (
                          <MenuItem key={s} value={s} sx={{ textTransform: 'capitalize' }}>{s}</MenuItem>
                        ))}
                      </TextField>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      <Card sx={{ borderRadius: 3, boxShadow: 2 }}>
        <Typography variant="h6" sx={{ p: 2, pb: 0 }}>Attendance History</Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'grey.100' }}>
                {user.role !== 'employee' && <TableCell><strong>Employee</strong></TableCell>}
                <TableCell><strong>Date</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
                <TableCell><strong>Marked By</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {records.map(rec => (
                <TableRow key={rec._id} hover>
                  {user.role !== 'employee' && <TableCell>{rec.employee?.name}</TableCell>}
                  <TableCell>{new Date(rec.date).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Chip label={rec.status} size="small" color={statusColor[rec.status]} sx={{ textTransform: 'capitalize' }} />
                  </TableCell>
                  <TableCell>{rec.markedBy?.name || '—'}</TableCell>
                </TableRow>
              ))}
              {records.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                    No attendance records for this month.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
}
