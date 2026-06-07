import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Box, Typography, Button, Card, CardContent, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, MenuItem, Alert, CircularProgress, Grid, IconButton
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';

const statusColor = {
  pending: 'warning',
  manager_approved: 'info',
  approved: 'success',
  rejected: 'error',
};

const statusLabel = {
  pending: 'Pending',
  manager_approved: 'Manager Approved',
  approved: 'Approved',
  rejected: 'Rejected',
};

export default function LeavesPage() {
  const { user, API } = useAuth();
  const [leaves, setLeaves]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [open, setOpen]         = useState(false);
  const [reviewOpen, setReviewOpen] = useState(null);
  const [comment, setComment]   = useState('');
  const [form, setForm]         = useState({
    leaveType: 'casual', startDate: '', endDate: '', reason: '',
  });
  const [msg, setMsg]     = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchLeaves = async () => {
    try {
      const { data } = await API.get('/leaves');
      setLeaves(data);
    } catch (e) {
      setError('Failed to load leaves');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLeaves(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleApply = async () => {
    setSaving(true);
    setError('');
    try {
      await API.post('/leaves', form);
      setMsg('Leave application submitted');
      setOpen(false);
      setForm({ leaveType: 'casual', startDate: '', endDate: '', reason: '' });
      fetchLeaves();
    } catch (e) {
      setError(e.response?.data?.message || 'Application failed');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this leave request?')) return;
    try {
      await API.delete(`/leaves/${id}`);
      setMsg('Leave cancelled');
      fetchLeaves();
    } catch (e) {
      setError(e.response?.data?.message || 'Cancel failed');
    }
  };

  const handleReview = async (action) => {
    setSaving(true);
    try {
      const endpoint = user.role === 'admin'
        ? `/leaves/${reviewOpen._id}/admin-review`
        : `/leaves/${reviewOpen._id}/manager-review`;
      await API.put(endpoint, { action, comment });
      setMsg(`Leave ${action === 'approve' ? 'approved' : 'rejected'} successfully`);
      setReviewOpen(null);
      setComment('');
      fetchLeaves();
    } catch (e) {
      setError(e.response?.data?.message || 'Review failed');
    } finally {
      setSaving(false);
    }
  };

  const canReview = (leave) => {
    if (user.role === 'manager' && leave.status === 'pending') return true;
    if (user.role === 'admin' && leave.status === 'manager_approved') return true;
    return false;
  };

  if (loading) return <CircularProgress sx={{ m: 4 }} />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight="bold">Leave Management</Typography>
        {user.role === 'employee' && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => { setError(''); setOpen(true); }}>
            Apply for Leave
          </Button>
        )}
      </Box>

      {msg && <Alert severity="success" onClose={() => setMsg('')} sx={{ mb: 2 }}>{msg}</Alert>}
      {error && !open && !reviewOpen && <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2 }}>{error}</Alert>}

      <Card sx={{ borderRadius: 3, boxShadow: 2 }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'grey.100' }}>
                {user.role !== 'employee' && <TableCell><strong>Employee</strong></TableCell>}
                <TableCell><strong>Type</strong></TableCell>
                <TableCell><strong>From</strong></TableCell>
                <TableCell><strong>To</strong></TableCell>
                <TableCell><strong>Days</strong></TableCell>
                <TableCell><strong>Reason</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
                <TableCell align="right"><strong>Actions</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {leaves.map(leave => (
                <TableRow key={leave._id} hover>
                  {user.role !== 'employee' && (
                    <TableCell>{leave.employee?.name}</TableCell>
                  )}
                  <TableCell sx={{ textTransform: 'capitalize' }}>{leave.leaveType}</TableCell>
                  <TableCell>{new Date(leave.startDate).toLocaleDateString()}</TableCell>
                  <TableCell>{new Date(leave.endDate).toLocaleDateString()}</TableCell>
                  <TableCell>{leave.totalDays}</TableCell>
                  <TableCell sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {leave.reason}
                  </TableCell>
                  <TableCell>
                    <Chip label={statusLabel[leave.status]} size="small" color={statusColor[leave.status]} />
                  </TableCell>
                  <TableCell align="right">
                    {canReview(leave) && (
                      <Button size="small" variant="outlined" onClick={() => setReviewOpen(leave)} sx={{ mr: 1 }}>
                        Review
                      </Button>
                    )}
                    {user.role === 'employee' && leave.status === 'pending' && (
                      <IconButton size="small" color="error" onClick={() => handleCancel(leave._id)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {leaves.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                    No leave requests found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Apply Leave Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Apply for Leave</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2, mt: 1 }}>{error}</Alert>}
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}>
              <TextField select label="Leave Type" name="leaveType" value={form.leaveType} onChange={handleChange} fullWidth>
                <MenuItem value="casual">Casual ({user?.leaveBalance?.casual ?? 0} days left)</MenuItem>
                <MenuItem value="sick">Sick ({user?.leaveBalance?.sick ?? 0} days left)</MenuItem>
                <MenuItem value="annual">Annual ({user?.leaveBalance?.annual ?? 0} days left)</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <TextField label="Start Date" name="startDate" type="date" value={form.startDate} onChange={handleChange} fullWidth InputLabelProps={{ shrink: true }} required />
            </Grid>
            <Grid item xs={6}>
              <TextField label="End Date" name="endDate" type="date" value={form.endDate} onChange={handleChange} fullWidth InputLabelProps={{ shrink: true }} required />
            </Grid>
            <Grid item xs={12}>
              <TextField label="Reason" name="reason" value={form.reason} onChange={handleChange} fullWidth multiline rows={3} required />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleApply} disabled={saving}>
            {saving ? <CircularProgress size={22} /> : 'Submit'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Review Dialog */}
      <Dialog open={!!reviewOpen} onClose={() => setReviewOpen(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Review Leave Request</DialogTitle>
        <DialogContent>
          {reviewOpen && (
            <Card variant="outlined" sx={{ mt: 1, mb: 2 }}>
              <CardContent>
                <Typography><strong>{reviewOpen.employee?.name}</strong></Typography>
                <Typography variant="body2" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                  {reviewOpen.leaveType} leave · {reviewOpen.totalDays} days
                </Typography>
                <Typography variant="body2" mt={1}>{reviewOpen.reason}</Typography>
              </CardContent>
            </Card>
          )}
          <TextField
            label="Comment (optional)" value={comment} onChange={(e) => setComment(e.target.value)}
            fullWidth multiline rows={2}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setReviewOpen(null)}>Cancel</Button>
          <Button color="error" variant="outlined" startIcon={<CloseIcon />} onClick={() => handleReview('reject')} disabled={saving}>
            Reject
          </Button>
          <Button color="success" variant="contained" startIcon={<CheckIcon />} onClick={() => handleReview('approve')} disabled={saving}>
            Approve
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
