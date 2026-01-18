import React, { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Grid,
  Typography,
  Alert,
  InputAdornment,
  Fade,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';
import {
  Person,
  LocalHospital,
  Favorite,
  Straighten,
  Science,
  MonitorWeight,
  Timeline,
  CalendarToday,
  Send,
} from '@mui/icons-material';
import { useLanguage } from '../contexts/LanguageContext';

const PatientForm = ({ onSubmit, onPredict, predictOnly = false, loading: externalLoading, darkMode }) => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    pregnancies: '',
    glucose: '',
    tension_sys: '',
    tension_dia: '',
    skinThickness: '',
    insulin: '',
    imc: '',
    diabetesPedigreeFunction: '',
    age: '',
    sexe: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const validateField = (name, value) => {
    let errorMsg = '';
    if (['glucose', 'tension_sys', 'tension_dia', 'imc', 'age', 'sexe'].includes(name)) {
      if (!value || value === '') {
        errorMsg = t('This field is required');
      }
    }
    if (['glucose', 'tension_sys', 'tension_dia', 'imc', 'age'].includes(name) && value) {
      const num = parseFloat(value);
      if (isNaN(num)) {
        errorMsg = t('Must be a number');
      } else {
        const ranges = {
          glucose: [0, 500],
          tension_sys: [0, 250],
          tension_dia: [0, 250],
          imc: [10, 100],
          age: [0, 150],
        };
        if (ranges[name] && (num < ranges[name][0] || num > ranges[name][1])) {
          errorMsg = t('Value must be between') + ` ${ranges[name][0]} - ${ranges[name][1]}`;
        }
      }
    }
    if (name === 'sexe' && value && !['M', 'F'].includes(value)) {
      errorMsg = t('Sex must be M or F');
    }
    setFieldErrors((prev) => ({ ...prev, [name]: errorMsg }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    validateField(name, value);
  };

  const validateData = () => {
    const requiredFields = ['glucose', 'tension_sys', 'tension_dia', 'imc', 'age', 'sexe'];
    const hasEmptyFields = requiredFields.some((field) => !formData[field] || formData[field] === '');
    const hasFieldErrors = Object.values(fieldErrors).some((e) => e);
    return !hasEmptyFields && !hasFieldErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!validateData()) {
      setError(t('Please correct the errors before submitting.'));
      setLoading(false);
      return;
    }

    try {
      const patientData = {
        age: parseInt(formData.age),
        sexe: formData.sexe,
        glucose: parseFloat(formData.glucose),
        imc: parseFloat(formData.imc),
        tension_sys: parseFloat(formData.tension_sys),
        tension_dia: parseFloat(formData.tension_dia),
        skinThickness: parseFloat(formData.skinThickness) || 0,
        insulin: parseFloat(formData.insulin) || 0,
        diabetesPedigreeFunction: parseFloat(formData.diabetesPedigreeFunction) || 0,
      };

      if (onSubmit) {
        onSubmit(patientData);
      }

      if (onPredict) {
        await onPredict(patientData);
      }
    } catch (err) {
      setError(err.message || 'Erreur lors de la validation des données');
    } finally {
      setLoading(false);
    }
  };

  const formFields = [
    {
      name: 'nom',
      label: t('Last Name'),
      type: 'text',
      icon: <Person sx={{ color: darkMode ? '#ffb74d' : '#ff9800' }} />,
      required: true,
      color: '#ffb74d',
    },
    {
      name: 'prenom',
      label: t('First Name'),
      type: 'text',
      icon: <Person sx={{ color: darkMode ? '#ffb74d' : '#ff9800' }} />,
      required: true,
      color: '#ffb74d',
    },
    {
      name: 'sexe',
      label: t('Sex'),
      type: 'select',
      options: [
        { value: 'M', label: t('Male') },
        { value: 'F', label: t('Female') },
      ],
      icon: <Person sx={{ color: darkMode ? '#ffb74d' : '#ff9800' }} />,
      required: true,
      color: '#ffb74d',
    },
    {
      name: 'pregnancies',
      label: t('Pregnancies'),
      type: 'number',
      icon: <Person sx={{ color: darkMode ? '#ffb74d' : '#ff9800' }} />,
      inputProps: { min: 0 },
      required: false,
      color: '#ffb74d',
    },
    {
      name: 'glucose',
      label: t('Glucose Level'),
      type: 'number',
      icon: <LocalHospital sx={{ color: darkMode ? '#f48fb1' : '#e91e63' }} />,
      inputProps: { min: 0, step: 0.1 },
      required: true,
      color: '#f48fb1',
      unit: t('mg/dL'),
    },
    {
      name: 'tension_sys',
      label: t('Systolic Blood Pressure'),
      type: 'number',
      icon: <Favorite sx={{ color: darkMode ? '#ef5350' : '#f44336' }} />,
      inputProps: { min: 0, step: 0.1 },
      required: true,
      color: '#ef5350',
      unit: t('mmHg'),
    },
    {
      name: 'tension_dia',
      label: t('Diastolic Blood Pressure'),
      type: 'number',
      icon: <Favorite sx={{ color: darkMode ? '#ef5350' : '#f44336' }} />,
      inputProps: { min: 0, step: 0.1 },
      required: true,
      color: '#ef5350',
      unit: t('mmHg'),
    },
    {
      name: 'skinThickness',
      label: t('Skin Thickness'),
      type: 'number',
      icon: <Straighten sx={{ color: darkMode ? '#81c784' : '#4caf50' }} />,
      inputProps: { min: 0, step: 0.1 },
      required: false,
      color: '#81c784',
      unit: t('mm'),
    },
    {
      name: 'insulin',
      label: t('Insulin Level'),
      type: 'number',
      icon: <Science sx={{ color: darkMode ? '#64b5f6' : '#2196f3' }} />,
      inputProps: { min: 0, step: 0.1 },
      required: false,
      color: '#64b5f6',
      unit: t('μU/mL'),
    },
    {
      name: 'imc',
      label: t('Body Mass Index'),
      type: 'number',
      icon: <MonitorWeight sx={{ color: darkMode ? '#ba68c8' : '#9c27b0' }} />,
      inputProps: { min: 0, step: 0.1 },
      required: true,
      color: '#ba68c8',
      unit: t('kg/m²'),
    },
    {
      name: 'diabetesPedigreeFunction',
      label: t('Diabetes Pedigree'),
      type: 'number',
      icon: <Timeline sx={{ color: darkMode ? '#4db6ac' : '#009688' }} />,
      inputProps: { min: 0, step: 0.01 },
      required: false,
      color: '#4db6ac',
    },
    {
      name: 'age',
      label: t('Age'),
      type: 'number',
      icon: <CalendarToday sx={{ color: darkMode ? '#ffb74d' : '#ff9800' }} />,
      inputProps: { min: 0 },
      required: true,
      color: '#ffb74d',
      unit: t('years'),
    },
  ];

  return (
    <Box sx={{ p: 3, maxWidth: 900, mx: 'auto' }}>
      <Fade in={true} timeout={500}>
        <Box>
          <Typography variant="h5" sx={{ mb: 3, fontWeight: 'bold', color: darkMode ? '#fff' : '#333' }}>
            {t('Patient Information')}
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Grid container spacing={2}>
            {formFields.map((field) => (
              <Grid item xs={12} sm={field.type === 'select' ? 12 : 6} key={field.name}>
                {field.type === 'select' ? (
                  <FormControl fullWidth>
                    <InputLabel>{field.label}</InputLabel>
                    <Select
                      name={field.name}
                      value={formData[field.name]}
                      onChange={handleChange}
                      label={field.label}
                    >
                      {field.options?.map((opt) => (
                        <MenuItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                ) : (
                  <TextField
                    fullWidth
                    name={field.name}
                    label={field.label}
                    type={field.type}
                    value={formData[field.name]}
                    onChange={handleChange}
                    error={!!fieldErrors[field.name]}
                    helperText={fieldErrors[field.name]}
                    inputProps={field.inputProps}
                    InputProps={{
                      startAdornment: field.icon ? (
                        <InputAdornment position="start">{field.icon}</InputAdornment>
                      ) : null,
                      endAdornment: field.unit ? (
                        <InputAdornment position="end">{field.unit}</InputAdornment>
                      ) : null,
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderColor: fieldErrors[field.name] ? '#f44336' : field.color,
                      },
                    }}
                  />
                )}
              </Grid>
            ))}
          </Grid>

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            {!predictOnly && (
              <Button
                variant="contained"
                color="primary"
                fullWidth
                onClick={handleSubmit}
                disabled={loading || externalLoading}
                startIcon={<Send />}
              >
                {loading || externalLoading ? t('Processing...') : t('Submit')}
              </Button>
            )}
          </Box>
        </Box>
      </Fade>
    </Box>
  );
};

export default PatientForm;
