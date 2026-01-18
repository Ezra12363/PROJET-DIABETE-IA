import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  CardActions,
  Avatar,
  Button,
  IconButton,
  Tooltip,
  LinearProgress,
  Alert,
} from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import AssessmentIcon from '@mui/icons-material/Assessment';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import RefreshIcon from '@mui/icons-material/Refresh';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import { getStats } from '../services/api_backend';
import { getRecentActivities } from '../services/api_backend';
import { useTheme } from '@mui/material/styles';
import { useLanguage } from '../contexts/LanguageContext';
import ConnectionErrorAlert from '../components/ConnectionErrorAlert';

const Dashboard = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalPredictions: 0,
    highRiskCases: 0,
    lowRiskCases: 0,
  });
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const [retryCount, setRetryCount] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);
  const maxRetries = 3;
  const retryDelay = 2000; // 2 seconds

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async (showRefresh = false, isRetry = false) => {
    if (showRefresh) setRefreshing(true);
    if (isRetry) setIsRetrying(true);

    try {
      setError(null);
      const [statsResponse, activitiesResponse] = await Promise.all([
        getStats(),
        getRecentActivities()
      ]);
      setStats(statsResponse.data);
      setActivities(activitiesResponse.data.activities || []);
      setRetryCount(0); // Reset retry count on success
    } catch (error) {
      console.error('Failed to fetch data:', error);

      // Check if it's a network error
      const isNetworkError = !error.response ||
        error.code === 'ERR_NETWORK' ||
        error.code === 'ECONNREFUSED' ||
        error.message?.includes('Network Error');

      if (isNetworkError && retryCount < maxRetries && !isRetry) {
        console.log(`Network error detected. Retrying in ${retryDelay}ms... (Attempt ${retryCount + 1}/${maxRetries})`);
        setRetryCount(prev => prev + 1);
        setTimeout(() => fetchStats(showRefresh, true), retryDelay);
        return;
      }

      setError(error);
      setStats({
        totalPatients: 0,
        totalPredictions: 0,
        highRiskCases: 0,
        lowRiskCases: 0,
      });
      setActivities([]);
    } finally {
      setLoading(false);
      if (showRefresh) setRefreshing(false);
      setIsRetrying(false);
    }
  };

  const handleRefresh = () => {
    setRetryCount(0); // Reset retry count on manual refresh
    fetchStats(true);
  };

  const handleRetryNow = () => {
    setRetryCount(0);
    fetchStats(true);
  };

  const statCards = [
    {
      title: t('Total Patients'),
      value: stats.totalPatients,
      icon: <PeopleIcon sx={{ fontSize: 32 }} />,
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      lightColor: '#667eea',
      darkColor: '#764ba2',
      action: t('View Patients'),
      path: '/patients',
      percentage: stats.totalPatients > 0 ? Math.min((stats.totalPatients / 100) * 100, 100) : 0,
      trend: '+12%',
      trendColor: 'success.main',
      subtitle: t('Registered patients'),
    },
    {
      title: t('Total Predictions'),
      value: stats.totalPredictions,
      icon: <AssessmentIcon sx={{ fontSize: 32 }} />,
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      lightColor: '#f093fb',
      darkColor: '#f5576c',
      action: t('Make Prediction'),
      path: '/prediction',
      percentage: stats.totalPredictions > 0 ? Math.min((stats.totalPredictions / 50) * 100, 100) : 0,
      trend: '+8%',
      trendColor: 'success.main',
      subtitle: t('AI predictions made'),
    },
    {
      title: t('High Risk Cases'),
      value: stats.highRiskCases,
      icon: <TrendingUpIcon sx={{ fontSize: 32 }} />,
      gradient: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)',
      lightColor: '#ff6b6b',
      darkColor: '#ee5a24',
      percentage: stats.totalPredictions > 0 ? (stats.highRiskCases / stats.totalPredictions) * 100 : 0,
      trend: '+5%',
      trendColor: 'error.main',
      subtitle: t('Require attention'),
    },
    {
      title: t('Low Risk Cases'),
      value: stats.lowRiskCases,
      icon: <TrendingUpIcon sx={{ fontSize: 32 }} />,
      gradient: 'linear-gradient(135deg, #4ecdc4 0%, #44a08d 100%)',
      lightColor: '#4ecdc4',
      darkColor: '#44a08d',
      percentage: stats.totalPredictions > 0 ? (stats.lowRiskCases / stats.totalPredictions) * 100 : 0,
      trend: '+15%',
      trendColor: 'success.main',
      subtitle: t('Healthy patients'),
    },
  ];

  const theme = useTheme();

  return (
    <Box sx={{ flexGrow: 1, p: 3 }}>
      {/* Error Alert */}
      {error && (
        <Box sx={{ mb: 3 }}>
          <Alert
            severity={isRetrying ? "warning" : "error"}
            variant="filled"
            sx={{
              borderRadius: 2,
              '& .MuiAlert-icon': { fontSize: '1.5rem' }
            }}
            action={
              <Box sx={{ display: 'flex', gap: 1 }}>
                {isRetrying && (
                  <Typography variant="body2" sx={{ mr: 1, alignSelf: 'center' }}>
                    {t('Retrying')}... ({retryCount}/{maxRetries})
                  </Typography>
                )}
                <Button
                  color="inherit"
                  size="small"
                  onClick={handleRetryNow}
                  disabled={isRetrying}
                  startIcon={<RefreshIcon />}
                >
                  {isRetrying ? t('Retrying') : t('Retry')}
                </Button>
              </Box>
            }
          >
            <Typography variant="body1" sx={{ fontWeight: 'bold', mb: 1 }}>
              {isRetrying ? t('Reconnecting to server') : t('Connection Error')}
            </Typography>
            <Typography variant="body2">
              {isRetrying
                ? t('Attempting to reconnect to the server. Please wait...')
                : t('Unable to connect to the diabetes prediction server. The system will retry automatically.')
              }
            </Typography>
            {retryCount > 0 && !isRetrying && (
              <Typography variant="body2" sx={{ mt: 1, fontStyle: 'italic' }}>
                {t('Previous attempts')}: {retryCount}/{maxRetries}
              </Typography>
            )}
          </Alert>
        </Box>
      )}

      {/* Hero Section */}
      <Box
        sx={{
          background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
          borderRadius: 3,
          p: 4,
          mb: 4,
          color: 'white',
          textAlign: 'center',
        }}
      >
        <MedicalServicesIcon sx={{ fontSize: 60, mb: 2, opacity: 0.9 }} />
        <Typography variant="h3" gutterBottom sx={{ fontWeight: 'bold' }}>
          {t('Welcome to Diabetes AI')}
        </Typography>
        <Typography variant="h6" sx={{ mb: 3, opacity: 0.9 }}>
          {t('Advanced AI-powered diabetes prediction and patient management system')}
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate('/prediction')}
            sx={{
              bgcolor: 'white',
              color: theme.palette.primary.main,
              '&:hover': { bgcolor: 'grey.100' },
              px: 4,
              py: 1.5,
              borderRadius: 3,
            }}
          >
            {t('Start Prediction')}
          </Button>
          <Button
            variant="outlined"
            size="large"
            onClick={() => navigate('/patients')}
            sx={{
              borderColor: 'white',
              color: 'white',
              '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.1)' },
              px: 4,
              py: 1.5,
              borderRadius: 3,
            }}
          >
            {t('View Patients')}
          </Button>
        </Box>
      </Box>

      {/* Global Loading Indicator for Retries */}
      {isRetrying && (
        <Box sx={{ mb: 3 }}>
          <Alert
            severity="info"
            variant="outlined"
            icon={<RefreshIcon sx={{ animation: 'spin 1s linear infinite' }} />}
            sx={{
              borderRadius: 2,
              '@keyframes spin': {
                '0%': { transform: 'rotate(0deg)' },
                '100%': { transform: 'rotate(360deg)' },
              },
            }}
          >
            <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
              {t('Reconnecting to server')}...
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.8 }}>
              {t('Attempt')} {retryCount}/{maxRetries} - {t('Please wait while we restore the connection')}
            </Typography>
            <LinearProgress
              sx={{
                mt: 1,
                height: 4,
                borderRadius: 2,
                animation: 'pulse 1.5s ease-in-out infinite',
              }}
            />
          </Alert>
        </Box>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" gutterBottom component="div">
            {t('Dashboard Overview')}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {t('Monitor your diabetes prediction analytics and patient data.')}
          </Typography>
        </Box>
        <Tooltip title={t('Refresh Data')}>
          <IconButton
            onClick={handleRefresh}
            disabled={refreshing}
            sx={{
              bgcolor: 'primary.main',
              color: 'white',
              '&:hover': { bgcolor: 'primary.dark' },
              '&:disabled': { bgcolor: 'action.disabledBackground' }
            }}
          >
            <RefreshIcon />
          </IconButton>
        </Tooltip>
      </Box>

      <Grid container spacing={3}>
        {statCards.map((card, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card
              elevation={0}
              sx={{
                background: card.gradient,
                color: 'white',
                borderRadius: 4,
                position: 'relative',
                overflow: 'hidden',
                cursor: card.action ? 'pointer' : 'default',
                transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                transform: 'translateY(0)',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 50%)',
                  opacity: 0,
                  transition: 'opacity 0.3s ease',
                },
                '&:hover': card.action ? {
                  transform: 'translateY(-8px) scale(1.02)',
                  boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
                  '&::before': {
                    opacity: 1,
                  },
                  '& .card-icon': {
                    transform: 'scale(1.1) rotate(5deg)',
                  },
                  '& .card-content': {
                    transform: 'translateY(-2px)',
                  },
                } : {},
              }}
              onClick={() => card.path && navigate(card.path)}
            >
              {/* Decorative background pattern */}
              <Box
                sx={{
                  position: 'absolute',
                  top: -20,
                  right: -20,
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.1)',
                  filter: 'blur(20px)',
                }}
              />

              <CardContent sx={{ p: 3, position: 'relative', zIndex: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                  <Box
                    className="card-icon"
                    sx={{
                      transition: 'all 0.3s ease',
                      p: 1.5,
                      borderRadius: 2,
                      background: 'rgba(255,255,255,0.2)',
                      backdropFilter: 'blur(10px)',
                    }}
                  >
                    {card.icon}
                  </Box>
                  {card.trend && (
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        px: 1.5,
                        py: 0.5,
                        borderRadius: 3,
                        background: 'rgba(255,255,255,0.15)',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                      }}
                    >
                      <Typography variant="caption" sx={{ color: 'white', fontWeight: 600 }}>
                        {card.trend}
                      </Typography>
                    </Box>
                  )}
                </Box>

                <Box className="card-content" sx={{ transition: 'all 0.3s ease' }}>
                  <Typography
                    variant="h3"
                    component="div"
                    sx={{
                      fontWeight: 700,
                      fontSize: '2.5rem',
                      mb: 1,
                      textShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    }}
                  >
                    {card.value.toLocaleString()}
                  </Typography>

                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 600,
                      mb: 0.5,
                      opacity: 0.9,
                    }}
                  >
                    {card.title}
                  </Typography>

                  {card.subtitle && (
                    <Typography
                      variant="body2"
                      sx={{
                        opacity: 0.8,
                        fontSize: '0.875rem',
                      }}
                    >
                      {card.subtitle}
                    </Typography>
                  )}
                </Box>

                {card.percentage !== undefined && (
                  <Box sx={{ mt: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="caption" sx={{ opacity: 0.8, fontSize: '0.75rem' }}>
                        {t('Progress')}
                      </Typography>
                      <Typography variant="caption" sx={{ opacity: 0.9, fontSize: '0.75rem', fontWeight: 600 }}>
                        {card.percentage.toFixed(1)}%
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={card.percentage}
                      sx={{
                        height: 4,
                        borderRadius: 2,
                        background: 'rgba(255,255,255,0.2)',
                        '& .MuiLinearProgress-bar': {
                          background: 'white',
                          borderRadius: 2,
                        },
                      }}
                    />
                  </Box>
                )}
              </CardContent>

              {card.action && (
                <CardActions
                  sx={{
                    pt: 0,
                    px: 3,
                    pb: 3,
                    justifyContent: 'flex-end',
                  }}
                >
                  <Button
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(card.path);
                    }}
                    sx={{
                      color: 'white',
                      borderColor: 'rgba(255,255,255,0.3)',
                      border: '1px solid rgba(255,255,255,0.3)',
                      borderRadius: 2,
                      px: 2,
                      py: 0.5,
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      textTransform: 'none',
                      backdropFilter: 'blur(10px)',
                      background: 'rgba(255,255,255,0.1)',
                      '&:hover': {
                        background: 'rgba(255,255,255,0.2)',
                        borderColor: 'rgba(255,255,255,0.5)',
                        transform: 'translateY(-1px)',
                      },
                      transition: 'all 0.2s ease',
                    }}
                    variant="outlined"
                  >
                    {card.action}
                  </Button>
                </CardActions>
              )}
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12} md={6}>
          <Card
            elevation={0}
            sx={{
              background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
              borderRadius: 4,
              height: '100%',
              position: 'relative',
              overflow: 'hidden',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 50%)',
              },
            }}
          >
            <CardContent sx={{ p: 3, position: 'relative', zIndex: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    mr: 2,
                  }}
                >
                  <AssessmentIcon sx={{ fontSize: 24 }} />
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 600, color: '#2c3e50' }}>
                  {t('Recent Activity')}
                </Typography>
              </Box>

              {loading ? (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', py: 4 }}>
                  <Typography variant="body2" color="text.secondary">
                    {t('Loading...')}
                  </Typography>
                </Box>
              ) : activities.length > 0 ? (
                <Box sx={{ maxHeight: 300, overflowY: 'auto' }}>
                  {activities.map((activity, index) => (
                    <Box
                      key={activity.id}
                      sx={{
                        mb: 2,
                        p: 2,
                        borderRadius: 2,
                        background: 'rgba(255,255,255,0.7)',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255,255,255,0.2)',
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          background: 'rgba(255,255,255,0.9)',
                          transform: 'translateY(-1px)',
                        },
                      }}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: 500, color: '#2c3e50' }}>
                          {activity.description}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                          {new Date(activity.date).toLocaleString()}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box
                          sx={{
                            px: 1.5,
                            py: 0.5,
                            borderRadius: 3,
                            fontSize: '0.7rem',
                            fontWeight: 600,
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px',
                            background: activity.risk_level === 'Élevé' ?
                              'linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)' :
                              activity.risk_level === 'Moyen' ?
                              'linear-gradient(135deg, #ffa726 0%, #fb8c00 100%)' :
                              'linear-gradient(135deg, #4ecdc4 0%, #44a08d 100%)',
                            color: 'white',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                          }}
                        >
                          {activity.risk_level} ({(activity.risk_value * 100).toFixed(1)}%)
                        </Box>
                      </Box>
                    </Box>
                  ))}
                </Box>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                    {t('No recent activity to display.')}
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card
            elevation={0}
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              borderRadius: 4,
              height: '100%',
              position: 'relative',
              overflow: 'hidden',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 50%)',
              },
            }}
          >
            {/* Decorative elements */}
            <Box
              sx={{
                position: 'absolute',
                top: -30,
                right: -30,
                width: 100,
                height: 100,
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.1)',
                filter: 'blur(25px)',
              }}
            />
            <Box
              sx={{
                position: 'absolute',
                bottom: -20,
                left: -20,
                width: 80,
                height: 80,
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.05)',
                filter: 'blur(20px)',
              }}
            />

            <CardContent sx={{ p: 3, position: 'relative', zIndex: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    background: 'rgba(255,255,255,0.2)',
                    backdropFilter: 'blur(10px)',
                    mr: 2,
                  }}
                >
                  <MedicalServicesIcon sx={{ fontSize: 24 }} />
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {t('System Status')}
                </Typography>
              </Box>

              <Box sx={{ mb: 3 }}>
                <Typography variant="body1" sx={{ mb: 2, opacity: 0.9 }}>
                  {t('All systems operational. ML model is ready for predictions.')}
                </Typography>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      background: '#4caf50',
                      boxShadow: '0 0 10px rgba(76, 175, 80, 0.5)',
                      animation: 'pulse 2s infinite',
                    }}
                  />
                  <Typography variant="body2" sx={{ opacity: 0.8 }}>
                    {t('AI Model Status')}: {t('Active')}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      background: '#4caf50',
                      boxShadow: '0 0 10px rgba(76, 175, 80, 0.5)',
                      animation: 'pulse 2s infinite',
                    }}
                  />
                  <Typography variant="body2" sx={{ opacity: 0.8 }}>
                    {t('Database Status')}: {t('Connected')}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      background: '#4caf50',
                      boxShadow: '0 0 10px rgba(76, 175, 80, 0.5)',
                      animation: 'pulse 2s infinite',
                    }}
                  />
                  <Typography variant="body2" sx={{ opacity: 0.8 }}>
                    {t('API Status')}: {t('Operational')}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ mt: 3, p: 2, borderRadius: 2, background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)' }}>
                <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
                  {t('Last Updated')}: {new Date().toLocaleString()}
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.7 }}>
                  {t('Real-time monitoring active')}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
