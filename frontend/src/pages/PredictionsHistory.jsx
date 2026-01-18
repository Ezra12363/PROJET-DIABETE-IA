import React from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
} from '@mui/material';
import { Download as DownloadIcon, Refresh as RefreshIcon } from '@mui/icons-material';
import { useLanguage } from '../contexts/LanguageContext';
import PredictionsTable from '../components/PredictionsTable';

const PredictionsHistory = () => {
  const { t } = useLanguage();

  const handleExportExcel = () => {
    // Fonction pour exporter en Excel
    alert(t('Export feature not yet implemented'));
  };

  const handleRefresh = () => {
    // Recharger la page
    window.location.reload();
  };

  return (
    <Box sx={{ flexGrow: 1, p: 3 }}>
      {/* En-tête */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom component="div">
          {t('Predictions History')}
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {t('View all diabetes predictions made in the system.')}
        </Typography>
      </Box>

      {/* Boutons d'action */}
      <Box sx={{ mb: 3, display: 'flex', gap: 2 }}>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={handleRefresh}
        >
          {t('Refresh')}
        </Button>
        <Button
          variant="outlined"
          startIcon={<DownloadIcon />}
          onClick={handleExportExcel}
        >
          {t('Export Excel')}
        </Button>
      </Box>

      {/* Contenu principal */}
      <PredictionsTable />

      {/* Informations supplémentaires */}
      <Paper elevation={2} sx={{ mt: 4, p: 3, backgroundColor: '#f5f5f5' }}>
        <Typography variant="h6" gutterBottom>
          ℹ️ {t('Information')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t('This page displays all diabetes predictions made in the system, including patient information, risk assessment scores, model confidence levels, and detailed SHAP analysis values.')}
        </Typography>
      </Paper>
    </Box>
  );
};

export default PredictionsHistory;
