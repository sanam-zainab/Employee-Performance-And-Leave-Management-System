import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Box, Typography, Button, Card, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Chip, IconButton, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, MenuItem, Alert, CircularProgress, Grid
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import PersonOffIcon from '@mui/icons-material/PersonOff';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import SearchIcon from '@mui/icons-material/Search';

const emptyForm = {
  name: '', email: '', password: '', role: 'employee',
  department: '', designation: '', managerId: '',
};

const roleColor = { admin: 'error', manager: 'warning', employee: 'success' };

export default function UsersPage() {
  const { API } = useAuth();
  const [users, setUsers]       = useState([]);
  const [managers, setManagers] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [open, setOpen]         = useState(false);
  const [editing, setEditing]   = useState(null);
  const [form, setForm]         = useState(emptyForm);
  const [msg, setMsg]           = useState('');
  const [error, setError]       = useState('');
  const [saving, setSaving]     = useState(false);
  const [search, setSearch]     = useState('');

  const fetchUsers = async () => {
    try {
      const { data } = await API.get('/users');
      setUsers(data);
      setManagers(data.filter(u => u.role === 'manager' && u.isActive));
    } catch (e) {
      setError('Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError('');
    setOpen(true);
  };

  const openEdit = (user) => {
    setEditing(user);
    setForm({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      department: user.department || '',
      designation: user.designation || '',
      managerId: user.managerId?._id || user.managerId || '',
    });
    setError('');
    setOpen(true);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      if (editing) {
        const { password, ...payload } = form;
        await API.put(`/users/${editing._id}`, payload);
        setMsg('Employee updated successfully');
      } else {
        await API.post('/users', form);
        setMsg('Employee created successfully');
      }
      setOpen(false);
      fetchUsers();
    } catch (e) {
      setError(e.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (id) => {
    if (!window.confirm('Deactivate this employee?')) return;
    try {
      await API.delete(`/users/${id}`);
      setMsg('Employee deactivated');
      fetchUsers();
    } catch (e) {
      setError(e.response?.data?.message || 'Deactivation failed');
    }
  };

  if (loading) return <CircularProgress sx={{ m: 4 }} />;

  const filtered = users.filter(u => {
    const q = search.toLowerCase();
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.department || '').toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q)
    );
  });

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight="bold">Employee Management</Typography>
        <Button variant="contained" startIcon={<PersonAddIcon />} onClick={openCreate}>
          Add Employee
        </Button>
      </Box>

      {msg && <Alert severity="success" onClose={() => setMsg('')} sx={{ mb: 2 }}>{msg}</Alert>}
      {error && !open && <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2 }}>{error}</Alert>}

      <TextField
        placeholder="Search by name, email, department, or role..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        fullWidth
        size="small"
        sx={{ mb: 2 }}
        InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} /> }}
      />

      <Card sx={{ borderRadius: 3, boxShadow: 2 }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'grey.100' }}>
                <TableCell><strong>Name</strong></TableCell>
                <TableCell><strong>Email</strong></TableCell>
                <TableCell><strong>Role</strong></TableCell>
                <TableCell><strong>Department</strong></TableCell>
                <TableCell><strong>Designation</strong></TableCell>
                <TableCell><strong>Manager</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
                <TableCell align="right"><strong>Actions</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map(user => (
                <TableRow key={user._id} hover>
                  <TableCell>{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <Chip label={user.role} size="small" color={roleColor[user.role]} />
                  </TableCell>
                  <TableCell>{user.department || '—'}</TableCell>
                  <TableCell>{user.designation || '—'}</TableCell>
                  <TableCell>{user.managerId?.name || '—'}</TableCell>
                  <TableCell>
                    <Chip
                      label={user.isActive ? 'Active' : 'Inactive'}
                      size="small"
                      color={user.isActive ? 'success' : 'default'}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton size="small" onClick={() => openEdit(user)} disabled={!user.isActive}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small" color="error"
                      onClick={() => handleDeactivate(user._id)}
                      disabled={!user.isActive}
                    >
                      <PersonOffIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                    {search ? 'No employees match your search.' : 'No employees yet. Click "Add Employee" to get started.'}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editing ? 'Edit Employee' : 'Add New Employee'}</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2, mt: 1 }}>{error}</Alert>}
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm={6}>
              <TextField label="Full Name" name="name" value={form.name} onChange={handleChange} fullWidth required />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Email" name="email" type="email" value={form.email} onChange={handleChange} fullWidth required />
            </Grid>
            {!editing && (
              <Grid item xs={12}>
                <TextField label="Password" name="password" type="password" value={form.password} onChange={handleChange} fullWidth required />
              </Grid>
            )}
            <Grid item xs={12} sm={6}>
              <TextField select label="Role" name="role" value={form.role} onChange={handleChange} fullWidth>
                <MenuItem value="employee">Employee</MenuItem>
                <MenuItem value="manager">Manager</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Department" name="department" value={form.department} onChange={handleChange} fullWidth />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Designation" name="designation" value={form.designation} onChange={handleChange} fullWidth />
            </Grid>
            {form.role === 'employee' && (
              <Grid item xs={12} sm={6}>
                <TextField select label="Manager" name="managerId" value={form.managerId} onChange={handleChange} fullWidth>
                  <MenuItem value="">None</MenuItem>
                  {managers.map(m => (
                    <MenuItem key={m._id} value={m._id}>{m.name}</MenuItem>
                  ))}
                </TextField>
              </Grid>
            )}
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} disabled={saving}>
            {saving ? <CircularProgress size={22} /> : editing ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
