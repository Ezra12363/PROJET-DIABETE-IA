import React from 'react';
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Snackbar,
  Paper,
} from '@mui/material';
import {
  CloudOff as CloudOffIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { useLanguage } from '../contexts/LanguageContext';

const ConnectionErrorAlert = ({ 
  visible = true, 
  onRetry = null, 
  severity = 'warning',
  variant = 'standard' // 'standard', 'snackbar', 'paper'
}) => {
  const { t } = useLanguage();
  const [open, setOpen] = React.useState(visible);

  const handleClose = () => {
    setOpen(false);
  };

  const alertContent = (
    <Alert 
      severity={severity} 
      icon={<CloudOffIcon />}
      action={
        onRetry && (
          <Button
            color="inherit"
            size="small"
            onClick={() => {
              onRetry();
              setOpen(false);
            }}
            startIcon={<RefreshIcon />}
          >
            {t('Retry')}
          </Button>
        )
      }
      sx={{
        width: '100%',
        '& .MuiAlert-message': {
          width: '100%',
        }
      }}
    >
      <AlertTitle>{t('Connection Error')}</AlertTitle>
      <Box sx={{ mt: 1 }}>
        <Box sx={{ mb: 1 }}>
          {t('Unable to connect to the backend server at')} <strong>http://localhost:8000</strong>
        </Box>
        <Box sx={{ fontSize: '0.875rem', opacity: 0.8 }}>
          <Box sx={{ mb: 0.5 }}>✓ {t('Ensure Django backend is running')}</Box>
          <Box sx={{ mb: 0.5 }}>✓ {t('Run')}: <code>python manage.py runserver</code></Box>
          <Box sx={{ mb: 0.5 }}>✓ {t('Check if PostgreSQL is running')}</Box>
          <Box>✓ {t('Verify the API endpoint')} /api/</Box>
        </Box>
      </Box>
    </Alert>
  );

  if (variant === 'snackbar') {
    return (
      <Snackbar
        open={open}
        autoHideDuration={null}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        {alertContent}
      </Snackbar>
    );
  }

  if (variant === 'paper') {
    return (
      <Paper elevation={1} sx={{ p: 2, mb: 3 }}>
        {alertContent}
      </Paper>
    );
  }

  return alertContent;
};

export default ConnectionErrorAlert;
