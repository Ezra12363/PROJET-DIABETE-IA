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
} from '@mui/material';
import api from '../services/api_backend';
import { predictionAPI } from '../services/api_fastapi';
import { useLanguage } from '../contexts/LanguageContext';

const PatientForm = lazy(() => import('../components/PatientForm'));
const ResultCard = lazy(() => import('../components/ResultCard'));
const ShapPlot = lazy(() => import('../components/ShapPlot'));
const PredictionsRecapTable = lazy(() => import('../components/PredictionsRecapTable'));

const PredictionPage = () => {
  const { t } = useLanguage();
  const [prediction, setPrediction] = useState(null);
  const [confidence, setConfidence] = useState(null);
  const [riskLevel, setRiskLevel] = useState(null);
  const [shapValues, setShapValues] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [patientData, setPatientData] = useState(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [showPredictionsTable, setShowPredictionsTable] = useState(false);

  const handlePrediction = async (patientData) => {
    // Étape 3 : Envoi des données vers l'API (Frontend → Backend)
    setLoading(true);
    setError('');
    setPatientData(patientData);
    
    try {
      // Vérification des données avant envoi
      if (!patientData || typeof patientData !== 'object') {
        throw new Error('Données patient invalides');
      }

      console.log('📤 Envoi de la prédiction:', patientData);
      
      // Étape 3 : POST /predict vers FastAPI
      const response = await predictionAPI.predictDiabetes(patientData);
      
      if (!response.data) {
        throw new Error('Réponse vide du serveur');
      }

      console.log('📥 Réponse reçue:', response.data);

      // Étape 9 : Réception des résultats
      setPrediction(response.data.prediction);
      setConfidence(response.data.confidence);
      setRiskLevel(response.data.risk_level);
      
      // Conversion des valeurs SHAP en tableau pour l'affichage
      if (response.data.shap_values && typeof response.data.shap_values === 'object') {
        const shapArray = Object.entries(response.data.shap_values).map(([feature, value]) => ({
          feature,
          value: typeof value === 'number' ? value : parseFloat(value) || 0
        }));
        setShapValues(shapArray);
      }

      // Étape 11 : Message de succès
      setSnackbarMessage(t('Prediction completed successfully!'));
      setSnackbarOpen(true);
      
      // Afficher le tableau récapitulatif des prédictions
      setShowPredictionsTable(true);
      
    } catch (err) {
      console.error('❌ Erreur de prédiction:', err);
      
      // Étape 12 : Gestion des erreurs
      let errorMessage = t('Failed to get prediction. Please try again.');
      
      if (err.response?.data?.detail) {
        errorMessage = err.response.data.detail;
      } else if (err.message && typeof err.message === 'string') {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };

  return (
    <Box sx={{ flexGrow: 1, p: 3 }}>
      <Typography variant="h4" gutterBottom component="div">
        {t('Diabetes Prediction')}
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        {t('Enter patient information to get a diabetes prediction with SHAP analysis.')}
      </Typography>

      <Grid container spacing={3}>
        {/* Form Section */}
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              {t('Patient Information')}
            </Typography>
            <Suspense fallback={<CircularProgress />}>
              <PatientForm onSubmit={handlePrediction} loading={loading} />
            </Suspense>
          </Paper>
        </Grid>

        {/* Results Section */}
        <Grid item xs={12} md={6}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Loading State */}
            {loading && (
              <Paper elevation={3} sx={{ p: 3, textAlign: 'center' }}>
                <CircularProgress sx={{ mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Analyzing Patient Data...
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Running AI prediction model
                </Typography>
              </Paper>
            )}

            {/* Error State */}
            {error && (
              <Alert severity="error">
                {error}
              </Alert>
            )}

            {/* Prediction Result */}
            <Paper elevation={3} sx={{ p: 3 }}>
              {patientData && prediction !== null && (
                <Typography variant="h6" gutterBottom sx={{ mb: 2 }}>
                  {t('Prediction Results for')} {patientData.prenom} {patientData.nom}
                </Typography>
              )}
              <Suspense fallback={<CircularProgress />}>
                <ResultCard prediction={prediction} confidence={confidence} riskLevel={riskLevel} shapValues={shapValues} />
              </Suspense>
            </Paper>

            {/* SHAP Analysis */}
            <Paper elevation={3} sx={{ p: 3, flex: 1 }}>
              <Typography variant="h6" gutterBottom>
                {t('SHAP Feature Importance Analysis')}
              </Typography>
              <Suspense fallback={<CircularProgress />}>
                <ShapPlot shapValues={shapValues} />
              </Suspense>
            </Paper>

            {/* Predictions History Table */}
            {showPredictionsTable && (
              <Suspense fallback={<CircularProgress />}>
                <PredictionsRecapTable trigger={showPredictionsTable} />
              </Suspense>
            )}

            {/* Reset Button */}
            {prediction !== null && (
              <Button
                variant="outlined"
                color="secondary"
                onClick={() => {
                  setPrediction(null);
                  setConfidence(null);
                  setRiskLevel(null);
                  setShapValues(null);
                  setPatientData(null);
                  setError('');
                  setShowPredictionsTable(false);
                }}
                sx={{ mt: 2 }}
              >
                {t('New Prediction')}
              </Button>
            )}
          </Box>
        </Grid>
      </Grid>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
        message={snackbarMessage}
      />
    </Box>
  );
};

export default PredictionPage;
