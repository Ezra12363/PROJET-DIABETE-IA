import React, { useState, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  Box,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  TextField,
  TablePagination,
} from '@mui/material';
import {
  Visibility as VisibilityIcon,
  ExpandMore as ExpandMoreIcon,
} from '@mui/icons-material';
import { useLanguage } from '../contexts/LanguageContext';
import api from '../services/api_backend';
import ConnectionErrorAlert from './ConnectionErrorAlert';

const PredictionsTable = () => {
  const { t } = useLanguage();
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPrediction, setSelectedPrediction] = useState(null);
  const [openDetails, setOpenDetails] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRiskLevel, setFilterRiskLevel] = useState('');

  // Charger les prédictions
  useEffect(() => {
    fetchPredictions();
  }, []);

  const fetchPredictions = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await api.get('/patients/predictions/');
      
      if (response.status === 200) {
        setPredictions(response.data.results || response.data);
      } else {
        setError({ message: t('Failed to load predictions') });
      }
    } catch (err) {
      console.error('Erreur lors du chargement des prédictions:', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  // Filtrer et chercher les prédictions
  const filteredPredictions = predictions.filter((pred) => {
    const matchesSearch = 
      (pred.patient_nom || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (pred.patient_prenom || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRiskLevel = !filterRiskLevel || pred.niveau_risque === filterRiskLevel;
    
    return matchesSearch && matchesRiskLevel;
  });

  // Pagination
  const paginatedPredictions = filteredPredictions.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleViewDetails = (prediction) => {
    setSelectedPrediction(prediction);
    setOpenDetails(true);
  };

  const handleCloseDetails = () => {
    setOpenDetails(false);
    setSelectedPrediction(null);
  };

  const getRiskLevelColor = (niveau_risque) => {
    switch (niveau_risque) {
      case 'Faible':
        return 'success';
      case 'Moyen':
        return 'warning';
      case 'Élevé':
        return 'error';
      default:
        return 'default';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <CircularProgress sx={{ mb: 2 }} />
        <Typography>{t('Loading...')}</Typography>
      </Paper>
    );
  }

  return (
    <Box>
      {/* Error Alert */}
      {error && (
        <Box sx={{ mb: 3 }}>
          <ConnectionErrorAlert 
            visible={true}
            onRetry={fetchPredictions}
            variant="paper"
          />
        </Box>
      )}

      {/* Barre de recherche et filtres */}
      <Box sx={{ mb: 3, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <TextField
          placeholder={t('Search by name, first name or gender')}
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setPage(0);
          }}
          size="small"
          sx={{ flexGrow: 1, minWidth: 250 }}
        />
        <TextField
          select
          label={t('Risk Level')}
          value={filterRiskLevel}
          onChange={(e) => {
            setFilterRiskLevel(e.target.value);
            setPage(0);
          }}
          size="small"
          sx={{ minWidth: 200 }}
          SelectProps={{
            native: true,
          }}
        >
          <option value="">{t('All')}</option>
          <option value="Faible">{t('Faible')}</option>
          <option value="Moyen">{t('Moyen')}</option>
          <option value="Élevé">{t('Élevé')}</option>
        </TextField>
      </Box>

      {/* Affichage des erreurs */}
      {error && (
        <Box sx={{ mb: 3 }}>
          <ConnectionErrorAlert 
            visible={true}
            onRetry={fetchPredictions}
            variant="paper"
          />
        </Box>
      )}

      {/* Table des prédictions */}
      {filteredPredictions.length > 0 ? (
        <>
          <TableContainer component={Paper} elevation={3}>
            <Table>
              <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>{t('ID Prediction')}</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>{t('Last Name')}</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>{t('First Name')}</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 'bold' }}>{t('Prediction Score')}</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 'bold' }}>{t('Risk Level')}</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 'bold' }}>{t('Model Confidence')}</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>{t('Date')}</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 'bold' }}>{t('Actions')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedPredictions.map((prediction) => (
                  <TableRow
                    key={prediction.id_pred}
                    hover
                    sx={{ '&:hover': { backgroundColor: '#f9f9f9' } }}
                  >
                    <TableCell sx={{ fontSize: '0.85rem', fontFamily: 'monospace' }}>
                      {prediction.id_pred.substring(0, 8)}...
                    </TableCell>
                    <TableCell>{prediction.patient_nom || '-'}</TableCell>
                    <TableCell>{prediction.patient_prenom || '-'}</TableCell>
                    <TableCell align="center">
                      <Typography
                        sx={{
                          fontWeight: 'bold',
                          color:
                            prediction.risque > 0.7
                              ? '#d32f2f'
                              : prediction.risque > 0.3
                              ? '#f57c00'
                              : '#388e3c',
                        }}
                      >
                        {(prediction.risque * 100).toFixed(1)}%
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={
                          prediction.niveau_risque === 'Faible'
                            ? t('Faible')
                            : prediction.niveau_risque === 'Moyen'
                            ? t('Moyen')
                            : t('Élevé')
                        }
                        color={getRiskLevelColor(prediction.niveau_risque)}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Typography sx={{ fontWeight: 'bold' }}>
                        {(prediction.confiance * 100).toFixed(1)}%
                      </Typography>
                    </TableCell>
                    <TableCell>{formatDate(prediction.date_pred)}</TableCell>
                    <TableCell align="center">
                      <Button
                        startIcon={<VisibilityIcon />}
                        onClick={() => handleViewDetails(prediction)}
                        size="small"
                        variant="outlined"
                      >
                        {t('View')}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Pagination */}
          <TablePagination
            rowsPerPageOptions={[5, 10, 25, 50]}
            component="div"
            count={filteredPredictions.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            labelRowsPerPage={t('Rows per page')}
          />
        </>
      ) : (
        <Paper sx={{ p: 3, textAlign: 'center' }}>
          <Typography color="info.main">{t('No predictions found.')}</Typography>
        </Paper>
      )}

      {/* Dialog pour les détails */}
      <Dialog open={openDetails} onClose={handleCloseDetails} maxWidth="sm" fullWidth>
        <DialogTitle>{t('Prediction Details')}</DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          {selectedPrediction && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {/* Patient Info */}
              <Box sx={{ pb: 2, borderBottom: '1px solid #e0e0e0' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
                  {t('Patient Information')}
                </Typography>
                <Typography variant="body2">
                  <strong>{t('Last Name')}:</strong> {selectedPrediction.patient_nom}
                </Typography>
                <Typography variant="body2">
                  <strong>{t('First Name')}:</strong> {selectedPrediction.patient_prenom}
                </Typography>
                <Typography variant="body2">
                  <strong>ID {t('Patient')}:</strong> {selectedPrediction.id_patient}
                </Typography>
              </Box>

              {/* Prediction Results */}
              <Box sx={{ pb: 2, borderBottom: '1px solid #e0e0e0' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
                  {t('Prediction Results')}
                </Typography>
                <Typography variant="body2">
                  <strong>{t('Prediction Score')}:</strong> {(selectedPrediction.risque * 100).toFixed(2)}%
                </Typography>
                <Typography variant="body2">
                  <strong>{t('Risk Level')}:</strong> {selectedPrediction.niveau_risque}
                </Typography>
                <Typography variant="body2">
                  <strong>{t('Model Confidence')}:</strong> {(selectedPrediction.confiance * 100).toFixed(2)}%
                </Typography>
                <Typography variant="body2">
                  <strong>{t('Date')}:</strong> {formatDate(selectedPrediction.date_pred)}
                </Typography>
              </Box>

              {/* SHAP Values */}
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
                  {t('SHAP Feature Importance Analysis')}
                </Typography>
                <Box sx={{ backgroundColor: '#f5f5f5', p: 2, borderRadius: 1, maxHeight: 300, overflowY: 'auto' }}>
                  {selectedPrediction.shap_values && typeof selectedPrediction.shap_values === 'object' ? (
                    <Box>
                      {Object.entries(selectedPrediction.shap_values).map(([feature, value]) => (
                        <Box key={feature} sx={{ mb: 1, display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="caption">{feature}:</Typography>
                          <Typography
                            variant="caption"
                            sx={{
                              fontWeight: 'bold',
                              color: typeof value === 'number' && value > 0 ? '#d32f2f' : '#388e3c',
                            }}
                          >
                            {typeof value === 'number' ? (value > 0 ? '+' : '') + value.toFixed(4) : value}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  ) : (
                    <Typography variant="caption">{t('No SHAP values available.')}</Typography>
                  )}
                </Box>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDetails}>{t('Close')}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PredictionsTable;
