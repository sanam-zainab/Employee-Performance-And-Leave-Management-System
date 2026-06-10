import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Box, Card, CardContent, TextField, Button,
  Typography, Alert, CircularProgress, Grid, List, ListItem, ListItemIcon, ListItemText
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';

const features = [
  'Leave application & multi-level approval workflow',
  'Employee, manager & admin role-based dashboards',
  'Performance reviews with charts and ratings',
  'Daily attendance tracking with monthly reports',
  'Internal messaging between staff members',
];

export default function Login() {
  const { login } = useAuth();
  const navigate  = useNavigate();

  const [form, setForm]       = useState({ email: '', password: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email || !form.password) {
      setError('Invalid input data. Email and password are required.');
      return;
    }
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      if (!err.response) {
        setError('Cannot reach backend. Make sure backend is running on port 5000 (npm run dev).');
      } else {
        setError(err.response?.data?.message || 'Login failed. Check credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f4f6f9' }}>
      <Grid container sx={{ minHeight: '100vh' }}>
        {/* Landing / homepage section */}
        <Grid
          item xs={12} md={6}
          sx={{
            display: 'flex', flexDirection: 'column', justifyContent: 'center',
            p: { xs: 4, md: 8 }, bgcolor: 'primary.main', color: 'white',
          }}
        >
          <Typography variant="h3" fontWeight="bold" mb={1}>EPLMS</Typography>
          <Typography variant="h6" mb={3} sx={{ opacity: 0.9 }}>
            Employee Performance & Leave Management System
          </Typography>
          <Typography variant="body1" mb={3} sx={{ opacity: 0.85, maxWidth: 480 }}>
            A full-stack web application for managing employee leaves, attendance,
            performance reviews, and workplace communication — built with React,
            Express, and MongoDB.
          </Typography>
          <List dense>
            {features.map((f) => (
              <ListItem key={f} disableGutters sx={{ color: 'white' }}>
                <ListItemIcon sx={{ minWidth: 36, color: 'white' }}>
                  <CheckCircleOutlineIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText primary={f} primaryTypographyProps={{ variant: 'body2' }} />
              </ListItem>
            ))}
          </List>
        </Grid>

        {/* Login form */}
        <Grid item xs={12} md={6} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: 3 }}>
          <Card sx={{ width: 400, p: 2, boxShadow: 4, borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h5" fontWeight="bold" textAlign="center" mb={0.5}>
                Welcome Back
              </Typography>
              <Typography variant="body2" color="text.secondary" textAlign="center" mb={3}>
                Sign in to your account
              </Typography>

              {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

              <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField
                  label="Email" name="email" type="email"
                  value={form.email} onChange={handleChange}
                  required fullWidth autoFocus
                />
                <TextField
                  label="Password" name="password" type="password"
                  value={form.password} onChange={handleChange}
                  required fullWidth
                />
                <Button
                  type="submit" variant="contained" size="large" fullWidth
                  disabled={loading} sx={{ mt: 1, borderRadius: 2 }}
                >
                  {loading ? <CircularProgress size={22} color="inherit" /> : 'Login'}
                </Button>
              </Box>

              <Box mt={3} p={1.5} bgcolor="#e8f4fd" borderRadius={2}>
                <Typography variant="caption" color="text.secondary">
                  <strong>First time?</strong> Create admin via POST /api/auth/register,
                  then add managers and employees from the Employees page.
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
