import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Box, Card, CardContent, TextField, Button,
  Typography, Alert, CircularProgress
} from '@mui/material';

export default function Login() {
  const { login } = useAuth();
  const navigate  = useNavigate();

  const [form, setForm]     = useState({ email: '', password: '' });
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: '#f4f6f9',
      }}
    >
      <Card sx={{ width: 380, p: 2, boxShadow: 4, borderRadius: 3 }}>
        <CardContent>
          <Typography variant="h5" fontWeight="bold" textAlign="center" mb={0.5}>
            EPLMS
          </Typography>
          <Typography variant="body2" color="text.secondary" textAlign="center" mb={3}>
            Employee Performance & Leave Management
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

          {/* Demo credentials hint */}
          <Box mt={3} p={1.5} bgcolor="#e8f4fd" borderRadius={2}>
            <Typography variant="caption" color="text.secondary">
              <strong>Demo:</strong> Register your admin account first via POST /api/auth/register,
              then create managers and employees from the Users page.
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
