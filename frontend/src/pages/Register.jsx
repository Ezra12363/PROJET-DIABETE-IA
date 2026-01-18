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

const Register = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const validateForm = () => {
    if (formData.password !== formData.confirmPassword) {
      setError(t('Passwords do not match'));
      return false;
    }
    if (formData.password.length < 6) {
      setError(t('Password must be at least 6 characters long'));
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (!validateForm()) {
      setLoading(false);
      return;
    }

    try {
      const { confirmPassword, ...registrationData } = formData;

      const response = await authAPI.register(registrationData);

      console.log("Registration successful:", response.data);

      setFormData({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
      });

      navigate('/login');

    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
      console.error("Registration failed:", err);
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
        <Box sx={{ textAlign: 'center', mb: 3 }}>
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

        {/* --- TITLE --- */}
       

        <Typography
          variant="body1"
          align="center"
          color="text.secondary"
          sx={{ mb: 3 }}
        >
          Create an account for the Diabetes Prediction System
        </Typography>

        {/* --- ERRORS --- */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}

        {/* --- FORM --- */}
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
            label="Email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            margin="normal"
            required
          />

          <TextField
            fullWidth
            label="Password"
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            margin="normal"
            required
          />

          <TextField
            fullWidth
            label="Confirm Password"
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            margin="normal"
            required
          />

          {/* --- SUBMIT BUTTON --- */}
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
            {loading ? <CircularProgress size={24} /> : 'Register'}
          </Button>

          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Already have an account?{' '}
              <Link component={RouterLink} to="/login" variant="body2">
                Sign in here
              </Link>
            </Typography>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default Register;
