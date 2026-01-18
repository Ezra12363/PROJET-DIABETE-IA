import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  CircularProgress,
  Alert,
} from '@mui/material';
import { useLanguage } from '../contexts/LanguageContext';
import api from '../services/api_backend';

const PredictionsRecapTable = ({ trigger }) => {
  const { t } = useLanguage();
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Charger les prédictions à chaque fois que trigger change
    if (trigger) {
      fetchPredictions();
    }
  }, [trigger]);

  const fetchPredictions = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await api.get('/patients/predictions/');
      
      if (response.status === 200) {
        const data = response.data.results || response.data;
        // Trier par date décroissante pour montrer les plus récentes en premier
        const sorted = Array.isArray(data) 
          ? data.sort((a, b) => new Date(b.date_pred) - new Date(a.date_pred))
          : [];
        setPredictions(sorted);
      }
    } catch (err) {
      console.error('Erreur lors du chargement des prédictions:', err);
      setError(t('Failed to load predictions'));
    } finally {
      setLoading(false);
    }
  };

  if (!trigger) {
    return null;
  }

  if (loading) {
    return (
      <Paper sx={{ p: 3, textAlign: 'center', mt: 3 }}>
        <CircularProgress sx={{ mb: 2 }} />
        <Typography>{t('Loading...')}</Typography>
      </Paper>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mt: 3 }}>
        {error}
      </Alert>
    );
  }

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const formatShapValues = (shap) => {
    if (!shap) return '-';
    if (typeof shap === 'string') {
      return shap;
    }
    // Afficher les top 3 features par importance
    return Object.entries(shap)
      .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
      .slice(0, 3)
      .map(([key, val]) => `${key}: ${(val || 0).toFixed(3)}`)
      .join(', ');
  };

  const getRiskColor = (niveau_risque) => {
    switch (niveau_risque) {
      case 'Faible':
        return '#4caf50';
      case 'Moyen':
        return '#ff9800';
      case 'Élevé':
        return '#d32f2f';
      default:
        return '#757575';
    }
  };

  return (
    <Paper sx={{ mt: 4, p: 3 }} elevation={3}>
      <Typography variant="h6" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }}>
        📊 {t('Recent Predictions')} (PostgreSQL)
      </Typography>

      {predictions.length === 0 ? (
        <Typography color="textSecondary" sx={{ textAlign: 'center', py: 2 }}>
          {t('No predictions found')}
        </Typography>
      ) : (
        <TableContainer>
          <Table size="small">
            <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>ID Prédiction</TableCell>
                <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                  {t('Prediction Score')}
                </TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>{t('Risk Level')}</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>SHAP Values</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>{t('Date')}</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>ID Patient (FK)</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {predictions.map((pred, index) => (
                <TableRow key={pred.id_pred || index} hover>
                  <TableCell sx={{ fontSize: '0.85rem', fontFamily: 'monospace' }}>
                    {pred.id_pred ? pred.id_pred.substring(0, 8) + '...' : '-'}
                  </TableCell>
                  <TableCell align="right">
                    <span
                      style={{
                        backgroundColor: getRiskColor(pred.niveau_risque),
                        color: 'white',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontWeight: 'bold',
                      }}
                    >
                      {(pred.risque * 100).toFixed(1)}%
                    </span>
                  </TableCell>
                  <TableCell>
                    <span
                      style={{
                        backgroundColor: getRiskColor(pred.niveau_risque),
                        color: 'white',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontWeight: 'bold',
                      }}
                    >
                      {pred.niveau_risque}
                    </span>
                  </TableCell>
                  <TableCell sx={{ fontSize: '0.80rem', maxWidth: '200px' }}>
                    {formatShapValues(pred.shap_values)}
                  </TableCell>
                  <TableCell sx={{ fontSize: '0.85rem' }}>
                    {formatDate(pred.date_pred)}
                  </TableCell>
                  <TableCell sx={{ fontSize: '0.80rem', fontFamily: 'monospace' }}>
                    {pred.id_patient_id ? pred.id_patient_id.substring(0, 8) + '...' : '-'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Typography variant="caption" sx={{ mt: 2, display: 'block', color: 'textSecondary' }}>
        📁 {t('Data is loaded from PostgreSQL table')}: <code>public.patients_prediction</code>
      </Typography>
    </Paper>
  );
};

export default PredictionsRecapTable;
