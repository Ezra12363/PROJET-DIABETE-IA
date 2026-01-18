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
  Card,
  CardContent,
  Chip,
  Avatar,
  Divider,
  Tooltip,
  IconButton,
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
  Clear,
  Info,
  CheckCircle,
  Warning,
} from '@mui/icons-material';
import { useLanguage } from '../contexts/LanguageContext';

const PatientFormPremium = ({ onSubmit, onPredict, predictOnly = false, loading: externalLoading, darkMode }) => {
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
  const [touched, setTouched] = useState({});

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
    return errorMsg === '';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (touched[name]) {
      validateField(name, value);
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    validateField(name, value);
  };

  const validateData = () => {
    const requiredFields = ['nom', 'prenom', 'glucose', 'tension_sys', 'tension_dia', 'imc', 'age', 'sexe'];
    const hasEmptyFields = requiredFields.some((field) => !formData[field] || formData[field] === '');
    const hasFieldErrors = Object.values(fieldErrors).some((e) => e);
    return !hasEmptyFields && !hasFieldErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Mark all fields as touched
    const allFields = Object.keys(formData);
    const newTouched = {};
    allFields.forEach(field => newTouched[field] = true);
    setTouched(newTouched);

    // Validate all fields
    let hasErrors = false;
    allFields.forEach(field => {
      if (!validateField(field, formData[field])) {
        hasErrors = true;
      }
    });

    if (hasErrors || !validateData()) {
      setError(t('Please correct the errors before submitting.'));
      setLoading(false);
      return;
    }

    try {
      const patientData = {
        nom: formData.nom,
        prenom: formData.prenom,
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

  const clearForm = () => {
    setFormData({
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
    setFieldErrors({});
    setTouched({});
    setError('');
  };

  const formFields = [
    {
      name: 'nom',
      label: t('Last Name'),
      type: 'text',
      icon: <Person sx={{ color: '#ffb74d' }} />,
      required: true,
      color: '#ffb74d',
      tooltip: t('Patient\'s family name'),
    },
    {
      name: 'prenom',
      label: t('First Name'),
      type: 'text',
      icon: <Person sx={{ color: '#ffb74d' }} />,
      required: true,
      color: '#ffb74d',
      tooltip: t('Patient\'s given name'),
    },
    {
      name: 'sexe',
      label: t('Sex'),
      type: 'select',
      options: [
        { value: 'M', label: t('Male') },
        { value: 'F', label: t('Female') },
      ],
      icon: <Person sx={{ color: '#ffb74d' }} />,
      required: true,
      color: '#ffb74d',
      tooltip: t('Patient\'s biological sex'),
    },
    {
      name: 'age',
      label: t('Age'),
      type: 'number',
      icon: <CalendarToday sx={{ color: '#ffb74d' }} />,
      inputProps: { min: 0 },
      required: true,
      color: '#ffb74d',
      unit: t('years'),
      tooltip: t('Patient\'s age in years'),
    },
    {
      name: 'glucose',
      label: t('Glucose Level'),
      type: 'number',
      icon: <LocalHospital sx={{ color: '#f48fb1' }} />,
      inputProps: { min: 0, step: 0.1 },
      required: true,
      color: '#f48fb1',
      unit: t('mg/dL'),
      tooltip: t('Blood glucose concentration'),
    },
    {
      name: 'tension_sys',
      label: t('Systolic Blood Pressure'),
      type: 'number',
      icon: <Favorite sx={{ color: '#ef5350' }} />,
      inputProps: { min: 0, step: 0.1 },
      required: true,
      color: '#ef5350',
      unit: t('mmHg'),
      tooltip: t('Systolic blood pressure'),
    },
    {
      name: 'tension_dia',
      label: t('Diastolic Blood Pressure'),
      type: 'number',
      icon: <Favorite sx={{ color: '#ef5350' }} />,
      inputProps: { min: 0, step: 0.1 },
      required: true,
      color: '#ef5350',
      unit: t('mmHg'),
      tooltip: t('Diastolic blood pressure'),
    },
    {
      name: 'imc',
      label: t('Body Mass Index'),
      type: 'number',
      icon: <MonitorWeight sx={{ color: '#ba68c8' }} />,
      inputProps: { min: 0, step: 0.1 },
      required: true,
      color: '#ba68c8',
      unit: t('kg/m²'),
      tooltip: t('Body Mass Index (BMI)'),
    },
    {
      name: 'pregnancies',
      label: t('Pregnancies'),
      type: 'number',
      icon: <Person sx={{ color: '#ffb74d' }} />,
      inputProps: { min: 0 },
      required: false,
      color: '#ffb74d',
      tooltip: t('Number of pregnancies (if applicable)'),
    },
    {
      name: 'skinThickness',
      label: t('Skin Thickness'),
      type: 'number',
      icon: <Straighten sx={{ color: '#81c784' }} />,
      inputProps: { min: 0, step: 0.1 },
      required: false,
      color: '#81c784',
      unit: t('mm'),
      tooltip: t('Triceps skin fold thickness'),
    },
    {
      name: 'insulin',
      label: t('Insulin Level'),
      type: 'number',
      icon: <Science sx={{ color: '#64b5f6' }} />,
      inputProps: { min: 0, step: 0.1 },
      required: false,
      color: '#64b5f6',
      unit: t('μU/mL'),
      tooltip: t('2-Hour serum insulin'),
    },
    {
      name: 'diabetesPedigreeFunction',
      label: t('Diabetes Pedigree'),
      type: 'number',
      icon: <Timeline sx={{ color: '#4db6ac' }} />,
      inputProps: { min: 0, step: 0.01 },
      required: false,
      color: '#4db6ac',
      tooltip: t('Diabetes pedigree function'),
    },
  ];

  const getFieldStatus = (fieldName) => {
    if (!touched[fieldName]) return 'default';
    if (fieldErrors[fieldName]) return 'error';
    if (formData[fieldName] && !fieldErrors[fieldName]) return 'success';
    return 'default';
  };

  const getFieldStatusIcon = (fieldName) => {
    const status = getFieldStatus(fieldName);
    switch (status) {
      case 'success': return <CheckCircle sx={{ color: 'success.main', fontSize: 16 }} />;
      case 'error': return <Warning sx={{ color: 'error.main', fontSize: 16 }} />;
      default: return null;
    }
  };

  return (
    <Box sx={{ maxWidth: 1000, mx: 'auto' }}>
      <Fade in={true} timeout={500}>
        <Card elevation={4} sx={{ borderRadius: 3, overflow: 'visible' }}>
          <CardContent sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: 'primary.main', mr: 2, width: 48, height: 48 }}>
                  <Person />
                </Avatar>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
                    {t('Patient Information')}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {t('Complete all required fields for accurate prediction')}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', gap: 1 }}>
                <Tooltip title={t('Clear form')}>
                  <IconButton onClick={clearForm} sx={{ color: 'text.secondary' }}>
                    <Clear />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>

            {error && (
              <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
                {error}
              </Alert>
            )}

            <Grid container spacing={3}>
              {formFields.map((field) => (
                <Grid item xs={12} sm={6} key={field.name}>
                  <Box sx={{ position: 'relative' }}>
                    <Tooltip title={field.tooltip} placement="top">
                      <Box>
                        {field.type === 'select' ? (
                          <FormControl
                            fullWidth
                            error={!!fieldErrors[field.name] && touched[field.name]}
                            sx={{
                              '& .MuiOutlinedInput-root': {
                                borderRadius: 2,
                                '&:hover fieldset': {
                                  borderColor: field.color,
                                },
                                '&.Mui-focused fieldset': {
                                  borderColor: field.color,
                                },
                              },
                            }}
                          >
                            <InputLabel sx={{ color: 'text.secondary' }}>
                              {field.label} {field.required && '*'}
                            </InputLabel>
                            <Select
                              name={field.name}
                              value={formData[field.name]}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              label={field.label}
                              startAdornment={
                                <InputAdornment position="start">
                                  {field.icon}
                                </InputAdornment>
                              }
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
                            onBlur={handleBlur}
                            error={!!fieldErrors[field.name] && touched[field.name]}
                            helperText={touched[field.name] ? fieldErrors[field.name] : ''}
                            inputProps={field.inputProps}
                            required={field.required}
                            InputProps={{
                              startAdornment: field.icon ? (
                                <InputAdornment position="start">
                                  {field.icon}
                                </InputAdornment>
                              ) : null,
                              endAdornment: field.unit ? (
                                <InputAdornment position="end">
                                  {field.unit}
                                </InputAdornment>
                              ) : null,
                            }}
                            sx={{
                              '& .MuiOutlinedInput-root': {
                                borderRadius: 2,
                                '&:hover fieldset': {
                                  borderColor: field.color,
                                },
                                '&.Mui-focused fieldset': {
                                  borderColor: field.color,
                                },
                              },
                              '& .MuiInputLabel-root': {
                                color: 'text.secondary',
                              },
                            }}
                          />
                        )}
                      </Box>
                    </Tooltip>

                    {/* Status indicator */}
                    {getFieldStatusIcon(field.name) && (
                      <Box sx={{ position: 'absolute', right: 8, top: 8 }}>
                        {getFieldStatusIcon(field.name)}
                      </Box>
                    )}
                  </Box>
                </Grid>
              ))}
            </Grid>

            <Divider sx={{ my: 4 }} />

            {/* Form validation summary */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                {t('Form Validation')}
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Chip
                  label={`${Object.keys(fieldErrors).filter(key => fieldErrors[key]).length} ${t('Errors')}`}
                  color={Object.values(fieldErrors).some(e => e) ? 'error' : 'success'}
                  variant="outlined"
                />
                <Chip
                  label={`${Object.keys(formData).filter(key => formData[key] && !fieldErrors[key]).length} ${t('Valid Fields')}`}
                  color="success"
                  variant="outlined"
                />
                <Chip
                  label={`${['nom', 'prenom', 'glucose', 'tension_sys', 'tension_dia', 'imc', 'age', 'sexe'].filter(field => formData[field] && !fieldErrors[field]).length}/8 ${t('Required')}`}
                  color={validateData() ? 'success' : 'warning'}
                  variant="outlined"
                />
              </Box>
            </Box>

            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
              {!predictOnly && (
                <Button
                  variant="contained"
                  size="large"
                  onClick={handleSubmit}
                  disabled={loading || externalLoading}
                  startIcon={<Send />}
                  sx={{
                    px: 6,
                    py: 2,
                    borderRadius: 3,
                    textTransform: 'none',
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
                    boxShadow: 4,
                    '&:hover': {
                      boxShadow: 8,
                      transform: 'translateY(-2px)',
                      transition: 'all 0.3s ease',
                      background: 'linear-gradient(45deg, #1976D2 30%, #1CB5E0 90%)',
                    },
                    '&:disabled': {
                      background: 'grey.400',
                      transform: 'none',
                    }
                  }}
                >
                  {loading || externalLoading ? t('Processing...') : t('Predict Diabetes Risk')}
                </Button>
              )}

              <Button
                variant="outlined"
                size="large"
                onClick={clearForm}
                sx={{
                  px: 4,
                  py: 2,
                  borderRadius: 3,
                  textTransform: 'none',
                  fontSize: '1.1rem',
                  fontWeight: 600,
                }}
              >
                {t('Clear Form')}
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Fade>
    </Box>
  );
};

export default PatientFormPremium;
