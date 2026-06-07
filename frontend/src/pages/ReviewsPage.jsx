import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Box, Typography, Button, Card, CardContent, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, MenuItem, Alert, CircularProgress, Grid, Rating, Slider
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip
} from 'recharts';

const ratingFields = [
  { key: 'productivity', label: 'Productivity' },
  { key: 'communication', label: 'Communication' },
  { key: 'teamwork', label: 'Teamwork' },
  { key: 'punctuality', label: 'Punctuality' },
  { key: 'technicalSkills', label: 'Technical Skills' },
];

const emptyForm = {
  employeeId: '', reviewPeriod: '', strengths: '', improvements: '', managerComments: '',
  ratings: { productivity: 3, communication: 3, teamwork: 3, punctuality: 3, technicalSkills: 3 },
};

export default function ReviewsPage() {
  const { user, API } = useAuth();
  const [reviews, setReviews]     = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [open, setOpen]           = useState(false);
  const [detailOpen, setDetailOpen] = useState(null);
  const [form, setForm]             = useState(emptyForm);
  const [msg, setMsg]             = useState('');
  const [error, setError]         = useState('');
  const [saving, setSaving]       = useState(false);

  const canCreate = user.role === 'admin' || user.role === 'manager';

  const fetchData = async () => {
    try {
      const [r, u] = await Promise.all([
        API.get('/reviews'),
        canCreate ? API.get('/users') : Promise.resolve({ data: [] }),
      ]);
      setReviews(r.data);
      setEmployees(u.data.filter(e => e.role === 'employee' && e.isActive));
    } catch (e) {
      setError('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleRating = (key, value) => {
    setForm({ ...form, ratings: { ...form.ratings, [key]: value } });
  };

  const handleCreate = async () => {
    setSaving(true);
    setError('');
    try {
      await API.post('/reviews', {
        employeeId: form.employeeId,
        reviewPeriod: form.reviewPeriod,
        ratings: form.ratings,
        strengths: form.strengths,
        improvements: form.improvements,
        managerComments: form.managerComments,
      });
      setMsg('Performance review submitted');
      setOpen(false);
      setForm(emptyForm);
      fetchData();
    } catch (e) {
      setError(e.response?.data?.message || 'Submission failed');
    } finally {
      setSaving(false);
    }
  };

  const handleAcknowledge = async (id) => {
    try {
      await API.put(`/reviews/${id}/acknowledge`);
      setMsg('Review acknowledged');
      fetchData();
      setDetailOpen(null);
    } catch (e) {
      setError(e.response?.data?.message || 'Acknowledge failed');
    }
  };

  const getRadarData = (review) =>
    ratingFields.map(f => ({ area: f.label, score: review.ratings[f.key] }));

  if (loading) return <CircularProgress sx={{ m: 4 }} />;

  const myReviews = reviews;
  const chartData = myReviews.slice(0, 6).map(r => ({
    period: r.reviewPeriod,
    score: parseFloat(r.overallScore),
  }));

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight="bold">Performance Reviews</Typography>
        {canCreate && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => { setError(''); setOpen(true); }}>
            Create Review
          </Button>
        )}
      </Box>

      {msg && <Alert severity="success" onClose={() => setMsg('')} sx={{ mb: 2 }}>{msg}</Alert>}
      {error && !open && !detailOpen && <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2 }}>{error}</Alert>}

      {/* Performance chart */}
      {chartData.length > 0 && (
        <Card sx={{ p: 2, mb: 3, borderRadius: 3, boxShadow: 2 }}>
          <Typography variant="h6" mb={2}>Performance Trend</Typography>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData}>
              <XAxis dataKey="period" />
              <YAxis domain={[0, 5]} />
              <Tooltip />
              <Bar dataKey="score" fill="#1565C0" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}

      <Card sx={{ borderRadius: 3, boxShadow: 2 }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'grey.100' }}>
                {user.role !== 'employee' && <TableCell><strong>Employee</strong></TableCell>}
                <TableCell><strong>Period</strong></TableCell>
                <TableCell><strong>Overall Score</strong></TableCell>
                <TableCell><strong>Reviewer</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
                <TableCell align="right"><strong>Actions</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {reviews.map(review => (
                <TableRow key={review._id} hover>
                  {user.role !== 'employee' && <TableCell>{review.employee?.name}</TableCell>}
                  <TableCell>{review.reviewPeriod}</TableCell>
                  <TableCell>
                    <Chip label={`${review.overallScore} / 5`} size="small" color="primary" />
                  </TableCell>
                  <TableCell>{review.reviewer?.name}</TableCell>
                  <TableCell>
                    <Chip
                      label={review.acknowledgedByEmployee ? 'Acknowledged' : 'Pending'}
                      size="small"
                      color={review.acknowledgedByEmployee ? 'success' : 'warning'}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Button size="small" variant="outlined" onClick={() => setDetailOpen(review)}>
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {reviews.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                    No performance reviews yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Create Review Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Create Performance Review</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2, mt: 1 }}>{error}</Alert>}
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm={6}>
              <TextField select label="Employee" name="employeeId" value={form.employeeId} onChange={handleChange} fullWidth required>
                {employees.map(e => (
                  <MenuItem key={e._id} value={e._id}>{e.name} — {e.department}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Review Period" name="reviewPeriod" value={form.reviewPeriod} onChange={handleChange} fullWidth required placeholder="e.g. Q1 2025" />
            </Grid>
            {ratingFields.map(f => (
              <Grid item xs={12} sm={6} key={f.key}>
                <Typography variant="body2" gutterBottom>{f.label}</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Slider
                    value={form.ratings[f.key]} min={1} max={5} step={1}
                    onChange={(_, v) => handleRating(f.key, v)}
                    marks valueLabelDisplay="auto"
                  />
                  <Rating value={form.ratings[f.key]} readOnly size="small" />
                </Box>
              </Grid>
            ))}
            <Grid item xs={12}>
              <TextField label="Strengths" name="strengths" value={form.strengths} onChange={handleChange} fullWidth multiline rows={2} />
            </Grid>
            <Grid item xs={12}>
              <TextField label="Areas for Improvement" name="improvements" value={form.improvements} onChange={handleChange} fullWidth multiline rows={2} />
            </Grid>
            <Grid item xs={12}>
              <TextField label="Manager Comments" name="managerComments" value={form.managerComments} onChange={handleChange} fullWidth multiline rows={2} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate} disabled={saving}>
            {saving ? <CircularProgress size={22} /> : 'Submit Review'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Review Detail Dialog */}
      <Dialog open={!!detailOpen} onClose={() => setDetailOpen(null)} maxWidth="md" fullWidth>
        <DialogTitle>Review Details — {detailOpen?.reviewPeriod}</DialogTitle>
        <DialogContent>
          {detailOpen && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <ResponsiveContainer width="100%" height={250}>
                  <RadarChart data={getRadarData(detailOpen)}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="area" tick={{ fontSize: 11 }} />
                    <PolarRadiusAxis domain={[0, 5]} />
                    <Radar dataKey="score" stroke="#1565C0" fill="#1565C0" fillOpacity={0.4} />
                  </RadarChart>
                </ResponsiveContainer>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" mb={1}>Overall: {detailOpen.overallScore} / 5</Typography>
                {detailOpen.strengths && (
                  <Box mb={2}>
                    <Typography variant="subtitle2" color="success.main">Strengths</Typography>
                    <Typography variant="body2">{detailOpen.strengths}</Typography>
                  </Box>
                )}
                {detailOpen.improvements && (
                  <Box mb={2}>
                    <Typography variant="subtitle2" color="warning.main">Improvements</Typography>
                    <Typography variant="body2">{detailOpen.improvements}</Typography>
                  </Box>
                )}
                {detailOpen.managerComments && (
                  <Box mb={2}>
                    <Typography variant="subtitle2">Manager Comments</Typography>
                    <Typography variant="body2">{detailOpen.managerComments}</Typography>
                  </Box>
                )}
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDetailOpen(null)}>Close</Button>
          {user.role === 'employee' && detailOpen && !detailOpen.acknowledgedByEmployee && (
            <Button variant="contained" onClick={() => handleAcknowledge(detailOpen._id)}>
              Acknowledge Review
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
}
