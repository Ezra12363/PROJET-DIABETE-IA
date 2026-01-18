import React, { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Box,
  TextField,
  Button,
  Typography,
  Paper,
  Alert,
  CircularProgress,
  Link,
  Avatar,
} from '@mui/material';
import { MedicalServices as MedicalServicesIcon } from '@mui/icons-material';
import { authAPI } from '../services/api_backend';
import { useLanguage } from '../contexts/LanguageContext';

const Login = ({ onLogin }) => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await authAPI.login(formData);

      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
      }
      if (response.data.user) {
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      if (onLogin) {
        onLogin();
      }

      navigate('/dashboard');
    } catch (err) {
      setError('Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', p: 3 }}>
      <Paper
        elevation={6}
        sx={{
          p: 4,
          width: '100%',
          maxWidth: 420,
          borderRadius: 4,
          backdropFilter: 'blur(12px)',
          backgroundColor: 'rgba(255,255,255,0.85)',
        }}
      >
        {/* --- HEADER BRAND --- */}
        <Box
          sx={{
            textAlign: 'center',
            mb: 3,
          }}
        >
          <Avatar
            sx={{
              mx: 'auto',
              width: 70,
              height: 70,
              bgcolor: '#0A6BFF',
            }}
          >
            <MedicalServicesIcon sx={{ fontSize: 40, color: 'white' }} />
          </Avatar>

          <Typography
            variant="h5"
            sx={{
              mt: 1,
              fontWeight: 'bold',
              color: '#0A2FFF',
            }}
          >
            Diabetes AI
          </Typography>

          <Typography
            variant="body2"
            sx={{
              color: '#004E92',
              letterSpacing: 0.5,
              fontSize: '0.8rem',
            }}
          >
            Medical Prediction System
          </Typography>
        </Box>

      

        <Typography
          variant="body1"
          align="center"
          color="text.secondary"
          sx={{ mb: 3 }}
        >
          Sign in to access the Diabetes Prediction System
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Username"
            name="username"
            value={formData.username}
            onChange={handleChange}
            margin="normal"
            required
          />

          <TextField
            fullWidth
            label="Password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            margin="normal"
            required
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{
              mt: 3,
              mb: 2,
              py: 1.2,
              fontSize: '1rem',
              textTransform: 'none',
              background: 'linear-gradient(90deg, #0A6BFF, #00D1FF)',
              fontWeight: 'bold',
              borderRadius: 2,
            }}
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} /> : 'Sign In'}
          </Button>

          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Don't have an account?{' '}
              <Link component={RouterLink} to="/register" variant="body2">
                Register here
              </Link>
            </Typography>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default Login;
