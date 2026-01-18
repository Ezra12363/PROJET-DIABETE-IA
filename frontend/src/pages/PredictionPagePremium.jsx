import React, { useState, lazy, Suspense } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Alert,
  CircularProgress,
  Button,
  Snackbar,
  Container,
  Card,
  CardContent,
  Chip,
  Avatar,
  Divider,
  Fade,
  Slide,
  Zoom,
  LinearProgress,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Analytics,
  Person,
  Assessment,
  Timeline,
  Refresh,
  CheckCircle,
  Warning,
  Error,
  Info,
  Science,
  TrendingUp,
  HealthAndSafety,
  MedicalServices,
} from '@mui/icons-material';
import api, { predictionsAPI } from '../services/api_backend';
import { predictionAPI } from '../services/api_fastapi';
import { useLanguage } from '../contexts/LanguageContext';

const PatientForm = lazy(() => import('../components/PatientFormPremium'));
const ResultCard = lazy(() => import('../components/ResultCard'));
const ShapPlot = lazy(() => import('../components/ShapPlot'));
const PredictionsRecapTable = lazy(() => import('../components/PredictionsRecapTable'));

const PredictionPagePremium = () => {
  const { t } = useLanguage();
  const [prediction, setPrediction] = useState(null);
  const [confidence, setConfidence] = useState(null);
  const [riskLevel, setRiskLevel] = useState(null);
  const [shapValues, setShapValues] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [patientData, setPatientData] = useState(null);
  const [responseData, setResponseData] = useState(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [showPredictionsTable, setShowPredictionsTable] = useState(false);
  const [progress, setProgress] = useState(0);

  const handlePrediction = async (patientData) => {
    setLoading(true);
    setError('');
    setPatientData(patientData);
    setProgress(0);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setProgress((prev) => Math.min(prev + Math.random() * 15, 90));
    }, 200);

    try {
      console.log('📤 Envoi de la prédiction:', patientData);

      const response = await predictionAPI.predictDiabetes(patientData);

      if (!response.data) {
        throw new Error('Réponse vide du serveur');
      }

      console.log('📥 Réponse reçue:', response.data);

      setPrediction(response.data.prediction);
      setConfidence(response.data.confidence);
      setRiskLevel(response.data.risk_level);
      setResponseData(response.data);

      if (response.data.shap_values && typeof response.data.shap_values === 'object') {
        const shapArray = Object.entries(response.data.shap_values).map(([feature, value]) => ({
          feature,
          value: typeof value === 'number' ? value : parseFloat(value) || 0
        }));
        setShapValues(shapArray);
      }

      // Automatically save prediction to PostgreSQL database
      try {
        console.log('💾 Sauvegarde automatique en BD PostgreSQL...');
        const saveResponse = await predictionsAPI.predict(patientData);
        console.log('✅ Prédiction sauvegardée en BD:', saveResponse.data);
      } catch (saveError) {
        console.error('❌ Erreur lors de la sauvegarde en BD:', saveError);
        // Continue with the prediction display even if save fails
      }

      setProgress(100);
      setSnackbarMessage(t('Prediction completed successfully!'));
      setSnackbarOpen(true);
      setShowPredictionsTable(true);

    } catch (err) {
      console.error('❌ Erreur de prédiction:', err);

      let errorMessage = t('Failed to get prediction. Please try again.');

      if (err.response?.data?.detail) {
        errorMessage = err.response.data.detail;
      } else if (err.message && typeof err.message === 'string') {
        errorMessage = err.message;
      }

      setError(errorMessage);
    } finally {
      clearInterval(progressInterval);
      setLoading(false);
    }
  };

  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };

  const resetForm = () => {
    setPrediction(null);
    setConfidence(null);
    setRiskLevel(null);
    setShapValues(null);
    setPatientData(null);
    setError('');
    setShowPredictionsTable(false);
    setProgress(0);
  };

  const getRiskIcon = (risk) => {
    if (!risk) return <Info />;
    switch (risk.toLowerCase()) {
      case 'faible': return <CheckCircle />;
      case 'moyen': return <Warning />;
      case 'élevé': return <Error />;
      default: return <Info />;
    }
  };

  const getRiskColor = (risk) => {
    if (!risk) return 'info';
    switch (risk.toLowerCase()) {
      case 'faible': return 'success';
      case 'moyen': return 'warning';
      case 'élevé': return 'error';
      default: return 'info';
    }
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
      py: 4
    }}>
      <Container maxWidth="xl">
        {/* Professional Header Section */}
        <Fade in={true} timeout={1000}>
          <Box sx={{
            textAlign: 'center',
            mb: 6,
            position: 'relative'
          }}>
            {/* Medical Cross Design */}
            <Box sx={{
              position: 'absolute',
              top: -30,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 80,
              height: 80,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: 'primary.main',
              borderRadius: '50%',
              boxShadow: '0 8px 32px rgba(25, 118, 210, 0.3)',
              zIndex: 1
            }}>
              <MedicalServices sx={{ fontSize: 40, color: 'white' }} />
            </Box>

            <Paper
              elevation={0}
              sx={{
                pt: 6,
                pb: 4,
                px: 4,
                mx: 'auto',
                maxWidth: 900,
                borderRadius: 4,
                background: 'rgba(255, 255, 255, 0.9)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
              }}
            >
              <Typography
                variant="h3"
                component="h1"
                gutterBottom
                sx={{
                  fontWeight: 700,
                  color: 'primary.main',
                  mb: 2,
                  fontSize: { xs: '2rem', md: '2.5rem' }
                }}
              >
                {t('Diabetes Risk Assessment')}
              </Typography>
              <Typography
                variant="h6"
                color="text.secondary"
                sx={{
                  maxWidth: 700,
                  mx: 'auto',
                  lineHeight: 1.6,
                  fontWeight: 400,
                  mb: 3,
                  fontSize: { xs: '1rem', md: '1.25rem' }
                }}
              >
                {t('Professional AI-powered medical analysis for diabetes prediction with detailed health insights')}
              </Typography>

              {/* Professional Feature Badges */}
              <Box sx={{
                display: 'flex',
                justifyContent: 'center',
                gap: 1,
                flexWrap: 'wrap',
                mt: 3,
                '& .MuiChip-root': {
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  px: 2,
                  py: 1
                }
              }}>
                <Chip
                  icon={<Science sx={{ fontSize: '1.2rem' }} />}
                  label={t('AI Medical Analysis')}
                  color="primary"
                  variant="filled"
                  size="medium"
                />
                <Chip
                  icon={<Assessment sx={{ fontSize: '1.2rem' }} />}
                  label={t('SHAP Explainability')}
                  color="secondary"
                  variant="filled"
                  size="medium"
                />
                <Chip
                  icon={<HealthAndSafety sx={{ fontSize: '1.2rem' }} />}
                  label={t('Clinical Grade')}
                  color="success"
                  variant="filled"
                  size="medium"
                />
                <Chip
                  icon={<TrendingUp sx={{ fontSize: '1.2rem' }} />}
                  label={t('Real-time Results')}
                  color="info"
                  variant="filled"
                  size="medium"
                />
              </Box>
            </Paper>
          </Box>
        </Fade>

        <Grid container spacing={4}>
          {/* Patient Information Form - Professional Design */}
          <Grid item xs={12} lg={5}>
            <Slide direction="right" in={true} timeout={800}>
              <Card
                elevation={4}
                sx={{
                  height: '100%',
                  borderRadius: 3,
                  background: 'white',
                  border: '1px solid rgba(0, 0, 0, 0.08)',
                  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                  position: 'sticky',
                  top: 20
                }}
              >
                <CardContent sx={{ p: 4 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                    <Avatar sx={{
                      bgcolor: 'primary.main',
                      mr: 3,
                      width: 60,
                      height: 60,
                      boxShadow: '0 4px 14px rgba(25, 118, 210, 0.3)'
                    }}>
                      <Person sx={{ fontSize: 30 }} />
                    </Avatar>
                    <Box>
                      <Typography variant="h5" sx={{ fontWeight: 600, mb: 1, color: 'primary.main' }}>
                        {t('Patient Information')}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {t('Complete patient details for accurate assessment')}
                      </Typography>
                    </Box>
                  </Box>

                  <Divider sx={{ mb: 3 }} />

                  <Suspense fallback={
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                      <CircularProgress size={40} />
                    </Box>
                  }>
                    <PatientForm onSubmit={handlePrediction} loading={loading} />
                  </Suspense>
                </CardContent>
              </Card>
            </Slide>
          </Grid>

          {/* Results Section - Professional Layout */}
          <Grid item xs={12} lg={7}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>

              {/* Loading State - Professional */}
              {loading && (
                <Zoom in={true}>
                  <Card
                    elevation={4}
                    sx={{
                      borderRadius: 3,
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      boxShadow: '0 8px 32px rgba(102, 126, 234, 0.2)',
                    }}
                  >
                    <CardContent sx={{ p: 4, textAlign: 'center' }}>
                      <CircularProgress sx={{ mb: 3, color: 'white' }} size={60} />
                      <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                        {t('Analyzing Patient Data')}
                      </Typography>
                      <Typography variant="body1" sx={{ opacity: 0.9, mb: 3 }}>
                        {t('Processing with advanced AI algorithms')}
                      </Typography>

                      <Box sx={{ width: '100%', mb: 2 }}>
                        <LinearProgress
                          variant="determinate"
                          value={progress}
                          sx={{
                            height: 10,
                            borderRadius: 5,
                            bgcolor: 'rgba(255,255,255,0.2)',
                            '& .MuiLinearProgress-bar': {
                              bgcolor: 'white',
                              borderRadius: 5
                            }
                          }}
                        />
                      </Box>

                      <Typography variant="body2" sx={{ opacity: 0.8, mb: 3 }}>
                        {Math.round(progress)}% {t('Complete')}
                      </Typography>

                      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
                        <Chip
                          icon={<Assessment />}
                          label={t('AI Analysis')}
                          sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white', fontWeight: 500 }}
                        />
                        <Chip
                          icon={<Science />}
                          label={t('Risk Calculation')}
                          sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white', fontWeight: 500 }}
                        />
                        <Chip
                          icon={<Timeline />}
                          label={t('SHAP Processing')}
                          sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white', fontWeight: 500 }}
                        />
                      </Box>
                    </CardContent>
                  </Card>
                </Zoom>
              )}

              {/* Error State - Professional */}
              {error && (
                <Slide direction="down" in={true}>
                  <Alert
                    severity="error"
                    variant="filled"
                    icon={<Error sx={{ fontSize: 28 }} />}
                    sx={{
                      borderRadius: 3,
                      boxShadow: '0 4px 20px rgba(244, 67, 54, 0.2)',
                      '& .MuiAlert-message': { fontSize: '1rem' }
                    }}
                    action={
                      <Button
                        color="inherit"
                        size="small"
                        onClick={resetForm}
                        sx={{ fontWeight: 600 }}
                      >
                        {t('Retry')}
                      </Button>
                    }
                  >
                    <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
                      {t('Analysis Error')}
                    </Typography>
                    <Typography variant="body1">
                      {error}
                    </Typography>
                  </Alert>
                </Slide>
              )}

              {/* Prediction Results - Professional Card */}
              <Zoom in={!!prediction} timeout={600}>
                <Card
                  elevation={4}
                  sx={{
                    borderRadius: 3,
                    background: 'white',
                    border: '1px solid rgba(76, 175, 80, 0.2)',
                    boxShadow: '0 4px 20px rgba(76, 175, 80, 0.1)',
                  }}
                >
                  <CardContent sx={{ p: 4 }}>
                    {patientData && prediction !== null && (
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
                        <Avatar
                          sx={{
                            bgcolor: getRiskColor(riskLevel) + '.main',
                            mr: 3,
                            width: 64,
                            height: 64,
                            boxShadow: '0 4px 14px rgba(0, 0, 0, 0.15)'
                          }}
                        >
                          {getRiskIcon(riskLevel)}
                        </Avatar>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="h5" sx={{ fontWeight: 600, mb: 1, color: 'primary.main' }}>
                            {t('Assessment Results')}
                          </Typography>
                          <Typography variant="body1" color="text.secondary" sx={{ mb: 1 }}>
                            {t('Patient')}: {patientData.prenom} {patientData.nom}
                          </Typography>
                          <Chip
                            label={riskLevel}
                            color={getRiskColor(riskLevel)}
                            size="large"
                            sx={{
                              fontWeight: 600,
                              fontSize: '1rem',
                              px: 2,
                              py: 1
                            }}
                          />
                        </Box>
                      </Box>
                    )}

                    <Suspense fallback={<CircularProgress size={40} />}>
                      <ResultCard
                        prediction={prediction}
                        confidence={confidence}
                        riskLevel={riskLevel}
                        shapValues={shapValues}
                        patientData={patientData}
                        responseData={responseData}
                      />
                    </Suspense>
                  </CardContent>
                </Card>
              </Zoom>

              {/* SHAP Analysis - Professional Card */}
              <Zoom in={!!shapValues} timeout={800}>
                <Card
                  elevation={4}
                  sx={{
                    borderRadius: 3,
                    background: 'white',
                    border: '1px solid rgba(156, 39, 176, 0.2)',
                    boxShadow: '0 4px 20px rgba(156, 39, 176, 0.1)',
                  }}
                >
                  <CardContent sx={{ p: 4 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                      <Avatar
                        sx={{
                          bgcolor: 'secondary.main',
                          mr: 3,
                          width: 64,
                          height: 64,
                          boxShadow: '0 4px 14px rgba(0, 0, 0, 0.15)'
                        }}
                      >
                        <Timeline sx={{ fontSize: 32 }} />
                      </Avatar>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="h5" sx={{ fontWeight: 600, mb: 1, color: 'secondary.main' }}>
                          {t('AI Explainability Analysis')}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {t('Detailed breakdown of factors influencing the prediction')}
                        </Typography>
                      </Box>
                    </Box>

                    <Suspense fallback={<CircularProgress size={40} />}>
                      <ShapPlot
                        shapValues={shapValues}
                        patientData={patientData}
                        responseData={responseData}
                      />
                    </Suspense>
                  </CardContent>
                </Card>
              </Zoom>

              {/* Professional Action Button */}
              {prediction !== null && (
                <Fade in={true} timeout={1000}>
                  <Box sx={{ textAlign: 'center', mt: 2 }}>
                    <Button
                      variant="contained"
                      size="large"
                      startIcon={<Refresh />}
                      onClick={resetForm}
                      sx={{
                        px: 6,
                        py: 2,
                        borderRadius: 3,
                        textTransform: 'none',
                        fontSize: '1.1rem',
                        fontWeight: 600,
                        boxShadow: '0 4px 20px rgba(25, 118, 210, 0.3)',
                        background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
                        '&:hover': {
                          boxShadow: '0 6px 25px rgba(25, 118, 210, 0.4)',
                          transform: 'translateY(-2px)',
                          transition: 'all 0.3s ease',
                          background: 'linear-gradient(45deg, #1976D2 30%, #1CB5E0 90%)',
                        }
                      }}
                    >
                      {t('Start New Assessment')}
                    </Button>
                  </Box>
                </Fade>
              )}
            </Box>
          </Grid>
        </Grid>

        {/* Professional History Section */}
        {showPredictionsTable && (
          <Fade in={true} timeout={1000}>
            <Box sx={{ mt: 6 }}>
              <Paper
                elevation={2}
                sx={{
                  borderRadius: 3,
                  p: 4,
                  background: 'white',
                  border: '1px solid rgba(0, 0, 0, 0.08)',
                  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)'
                }}
              >
                <Typography variant="h5" sx={{ fontWeight: 600, mb: 3, color: 'primary.main' }}>
                  {t('Assessment History')}
                </Typography>
                <Suspense fallback={<CircularProgress size={50} />}>
                  <PredictionsRecapTable trigger={showPredictionsTable} />
                </Suspense>
              </Paper>
            </Box>
          </Fade>
        )}

        {/* Professional Success Notification */}
        <Snackbar
          open={snackbarOpen}
          autoHideDuration={6000}
          onClose={handleSnackbarClose}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert
            onClose={handleSnackbarClose}
            severity="success"
            variant="filled"
            sx={{
              borderRadius: 3,
              boxShadow: '0 4px 20px rgba(76, 175, 80, 0.3)',
              '& .MuiAlert-icon': { fontSize: 24 }
            }}
            icon={<CheckCircle />}
          >
            <Typography variant="body1" sx={{ fontWeight: 500 }}>
              {snackbarMessage}
            </Typography>
          </Alert>
        </Snackbar>
      </Container>
    </Box>
  );
};

export default PredictionPagePremium;
