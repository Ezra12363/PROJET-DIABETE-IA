 import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  LinearProgress,
  Paper,
  Grid,
  Alert,
  Button,
  Collapse,
  IconButton,
  Divider,
  Avatar,
  Tooltip,
  Fade,
  Zoom,
  Badge,
} from '@mui/material';
import {
  CheckCircle,
  Warning,
  Error,
  Info,
  ExpandMore,
  ExpandLess,
  MedicalServices,
  TrendingUp,
  TrendingDown,
  Assessment,
  HealthAndSafety,
  LocalHospital,
  Restaurant,
  FitnessCenter,
  MonitorHeart,
  Science,
  Psychology,
  Medication,
} from '@mui/icons-material';
import { useLanguage } from '../contexts/LanguageContext';

const ResultCard = ({ prediction, confidence, shapValues, riskLevel, patientData, responseData }) => {
  const { t } = useLanguage();
  const [expandedSections, setExpandedSections] = useState({
    recommendations: true,
    analysis: false,
    prevention: false,
  });
  const [animatedProgress, setAnimatedProgress] = useState(0);

  // Animation effect for progress bars
  useEffect(() => {
    if (prediction !== null) {
      const timer = setTimeout(() => {
        setAnimatedProgress(prediction * 100);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [prediction]);

  // Dynamic risk assessment with multiple factors
  const getDynamicRiskAssessment = () => {
    if (!prediction || !patientData || !shapValues) return null;

    const riskFactors = {
      age: patientData.age || 0,
      glucose: patientData.glucose || 0,
      imc: patientData.imc || 0,
      tension_sys: patientData.tension_sys || 0,
      tension_dia: patientData.tension_dia || 0,
    };

    const shapMap = {};
    shapValues.forEach(item => {
      shapMap[item.feature] = item.value;
    });

    // Calculate risk score based on multiple factors
    let riskScore = prediction;
    let criticalFactors = [];
    let protectiveFactors = [];

    // Age factor
    if (riskFactors.age > 45) {
      riskScore += 0.1;
      if (shapMap.age > 0) criticalFactors.push('age');
    } else if (riskFactors.age < 30) {
      protectiveFactors.push('age');
    }

    // Glucose factor
    if (riskFactors.glucose > 126) {
      riskScore += 0.15;
      criticalFactors.push('glucose');
    } else if (riskFactors.glucose < 100) {
      protectiveFactors.push('glucose');
    }

    // BMI factor
    if (riskFactors.imc > 30) {
      riskScore += 0.12;
      criticalFactors.push('bmi');
    } else if (riskFactors.imc < 25) {
      protectiveFactors.push('bmi');
    }

    // Blood pressure factor
    if (riskFactors.tension_sys > 140 || riskFactors.tension_dia > 90) {
      riskScore += 0.08;
      criticalFactors.push('blood_pressure');
    }

    return {
      adjustedRisk: Math.min(Math.max(riskScore, 0), 1),
      criticalFactors,
      protectiveFactors,
      riskFactors,
    };
  };

  const riskAssessment = getDynamicRiskAssessment();

  // Enhanced risk categorization with dynamic thresholds
  const getEnhancedRiskCategory = () => {
    const basePrediction = prediction || 0;
    const adjustedRisk = riskAssessment?.adjustedRisk || basePrediction;

    if (adjustedRisk < 0.25) {
      return {
        category: t('Très Faible'),
        color: 'success',
        icon: <CheckCircle />,
        bgColor: '#e8f5e9',
        severity: 'success',
        priority: 1,
      };
    } else if (adjustedRisk < 0.4) {
      return {
        category: t('Faible'),
        color: 'success',
        icon: <CheckCircle />,
        bgColor: '#e8f5e9',
        severity: 'success',
        priority: 2,
      };
    } else if (adjustedRisk < 0.6) {
      return {
        category: t('Modéré'),
        color: 'warning',
        icon: <Warning />,
        bgColor: '#fff3e0',
        severity: 'warning',
        priority: 3,
      };
    } else if (adjustedRisk < 0.8) {
      return {
        category: t('Élevé'),
        color: 'error',
        icon: <Error />,
        bgColor: '#ffebee',
        severity: 'error',
        priority: 4,
      };
    } else {
      return {
        category: t('Très Élevé'),
        color: 'error',
        icon: <Error />,
        bgColor: '#ffebee',
        severity: 'error',
        priority: 5,
      };
    }
  };

  const riskProfile = getEnhancedRiskCategory();
  const confidencePercent = confidence ? Math.round(confidence * 100) : 0;
  const predictionPercent = prediction ? Math.round(prediction * 100) : 0;
  const adjustedRiskPercent = riskAssessment ? Math.round(riskAssessment.adjustedRisk * 100) : predictionPercent;

  // Dynamic recommendations based on risk profile and patient factors
  const getDynamicRecommendations = () => {
    const recommendations = {
      immediate: [],
      shortTerm: [],
      longTerm: [],
      lifestyle: [],
      medical: [],
    };

    if (!riskAssessment) return recommendations;

    const { criticalFactors, protectiveFactors, riskFactors } = riskAssessment;

    // Immediate actions based on critical factors
    if (criticalFactors.includes('glucose')) {
      recommendations.immediate.push({
        text: t('Schedule immediate blood glucose monitoring'),
        icon: <MonitorHeart />,
        priority: 'high',
      });
    }

    if (criticalFactors.includes('blood_pressure')) {
      recommendations.immediate.push({
        text: t('Consult cardiologist for blood pressure management'),
        icon: <MedicalServices />,
        priority: 'high',
      });
    }

    // Short-term recommendations
    if (riskFactors.imc > 30) {
      recommendations.shortTerm.push({
        text: t('Start weight management program within 2 weeks'),
        icon: <FitnessCenter />,
        priority: 'medium',
      });
    }

    if (riskFactors.age > 45 && !criticalFactors.includes('glucose')) {
      recommendations.shortTerm.push({
        text: t('Annual diabetes screening recommended'),
        icon: <Assessment />,
        priority: 'medium',
      });
    }

    // Lifestyle recommendations
    recommendations.lifestyle.push({
      text: t('Maintain balanced Mediterranean diet'),
      icon: <Restaurant />,
      priority: 'medium',
    });

    recommendations.lifestyle.push({
      text: t('Regular physical activity (150 min/week)'),
      icon: <FitnessCenter />,
      priority: 'medium',
    });

    // Medical recommendations based on risk level
    if (riskProfile.priority >= 4) {
      recommendations.medical.push({
        text: t('Immediate endocrinologist consultation'),
        icon: <LocalHospital />,
        priority: 'high',
      });
      recommendations.medical.push({
        text: t('Consider preventive medication'),
        icon: <Medication />,
        priority: 'high',
      });
    } else if (riskProfile.priority >= 3) {
      recommendations.medical.push({
        text: t('Regular medical follow-up every 6 months'),
        icon: <MedicalServices />,
        priority: 'medium',
      });
    }

    return recommendations;
  };

  const recommendations = getDynamicRecommendations();

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  // Enhanced risk message with contextual information
  const getEnhancedRiskMessage = () => {
    const messages = {
      1: t('risk_message_1'),
      2: t('risk_message_2'),
      3: t('risk_message_3'),
      4: t('risk_message_4'),
      5: t('risk_message_5'),
    };

    return messages[riskProfile.priority] || t('risk_assessment_completed');
  };

  return (
    <Box>
      {/* Étape 10 : Affichage du score de risque */}
      {prediction !== null && prediction !== undefined ? (
        <>
          {/* Alerte principale avec niveau de risque */}
          <Alert severity={riskProfile.severity} icon={riskProfile.icon} sx={{ mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="h6" sx={{ mb: 0.5 }}>
                  {t('Risk Assessment Results')}
                </Typography>
                <Typography variant="body2">
                  {getEnhancedRiskMessage()}
                </Typography>
              </Box>
            </Box>
          </Alert>

          <Grid container spacing={3}>
            {/* Cartes de statistiques */}
            <Grid item xs={12} sm={6} md={4}>
              <Paper elevation={2} sx={{ p: 2, backgroundColor: riskProfile.bgColor, borderLeft: `4px solid #1976d2` }}>
                <Typography color="text.secondary" gutterBottom>
                  {t('Risk Level')}
                </Typography>
                <Chip
                  label={riskProfile.category}
                  color={riskProfile.color}
                  variant="filled"
                  size="large"
                  icon={riskProfile.icon}
                  sx={{ mb: 1, fontSize: '1rem' }}
                />
                <Typography variant="body2" color="text.secondary">
                  {riskProfile.category === t('Faible') && t('Risk Status: Low')}
                  {riskProfile.category === t('Moyen') && t('Risk Status: Moderate')}
                  {riskProfile.category === t('Élevé') && t('Risk Status: High')}
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <Paper elevation={2} sx={{ p: 2, backgroundColor: '#f3e5f5', borderLeft: `4px solid #7b1fa2` }}>
                <Typography color="text.secondary" gutterBottom>
                  {t('Prediction Score')}
                </Typography>
                <Typography variant="h5" sx={{ mb: 1, fontWeight: 'bold', color: '#1976d2' }}>
                  {predictionPercent}%
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t('Probability of diabetes')}
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <Paper elevation={2} sx={{ p: 2, backgroundColor: '#e0f2f1', borderLeft: `4px solid #00796b` }}>
                <Typography color="text.secondary" gutterBottom>
                  {t('Model Confidence')}
                </Typography>
                <Typography variant="h5" sx={{ mb: 1, fontWeight: 'bold', color: '#1976d2' }}>
                  {confidencePercent}%
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t('Prediction confidence')}
                </Typography>
              </Paper>
            </Grid>
          </Grid>



          {/* Barre de progression du risque */}
          <Card elevation={3} sx={{ mt: 3, mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                {t('Risk Progression')}
              </Typography>
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">{t('No Risk')}</Typography>
                  <Typography variant="body2">{t('Low')}</Typography>
                  <Typography variant="body2">{t('Moderate')}</Typography>
                  <Typography variant="body2">{t('High')}</Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={predictionPercent}
                  color={riskProfile.color}
                  sx={{ height: 12, borderRadius: 6 }}
                />
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="caption" sx={{ display: 'block', mb: 0.5 }}>
                    {t('Faible')}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    0-30%
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="caption" sx={{ display: 'block', mb: 0.5 }}>
                    {t('Moyen')}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    30-70%
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="caption" sx={{ display: 'block', mb: 0.5 }}>
                    {t('Élevé')}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    70%+
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>

          {/* Confiance du modèle */}
          <Card elevation={3} sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                {t('Prediction Confidence')}
              </Typography>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  {t('Model Certainty Level')}
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={confidencePercent}
                  color="success"
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>
              <Typography variant="body2" color="text.secondary">
                {confidencePercent}% {t('confident in this prediction')}
              </Typography>
            </CardContent>
          </Card>

          {/* Résultats détaillés et recommandations de santé */}
          <Card elevation={3} sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <HealthAndSafety sx={{ mr: 1, color: 'primary.main' }} />
                {t('Detailed Results & Health Recommendations')}
              </Typography>

              {/* Texte de résultat selon le niveau de risque */}
              <Box sx={{ mb: 3, p: 2, backgroundColor: riskProfile.bgColor, borderRadius: 2 }}>
                <Typography variant="h6" sx={{ mb: 1, fontWeight: 'bold' }}>
                  {t('Prediction Result')}:
                </Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>
                  {riskProfile.priority === 1 && t('Based on the AI model analysis, your diabetes risk is very low. Your health indicators are within excellent ranges. Continue maintaining your healthy lifestyle.')}
                  {riskProfile.priority === 2 && t('The AI model indicates a low diabetes risk. Your health parameters are generally good, but some monitoring may be beneficial.')}
                  {riskProfile.priority === 3 && t('The AI analysis shows moderate diabetes risk. Some of your health indicators suggest the need for attention and lifestyle improvements.')}
                  {riskProfile.priority === 4 && t('The AI model detects elevated diabetes risk. Several health indicators are concerning and require medical attention.')}
                  {riskProfile.priority === 5 && t('Critical diabetes risk detected by the AI model. Immediate medical intervention is strongly recommended.')}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t('Risk Score')}: {predictionPercent}% | {t('Confidence')}: {confidencePercent}%
                </Typography>
              </Box>

              {/* Recommandations personnalisées */}
              <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                <MedicalServices sx={{ mr: 1, color: 'secondary.main' }} />
                {t('Personalized Health Recommendations')}
              </Typography>

              <Grid container spacing={2}>
                {/* Recommandations immédiates */}
                {recommendations.immediate.length > 0 && (
                  <Grid item xs={12}>
                    <Paper sx={{ p: 2, backgroundColor: '#ffebee', borderLeft: '4px solid #f44336' }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#d32f2f', mb: 1 }}>
                        🚨 {t('Immediate Actions Required')}
                      </Typography>
                      {recommendations.immediate.map((rec, index) => (
                        <Box key={index} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                          {rec.icon}
                          <Typography variant="body2" sx={{ ml: 1 }}>
                            {rec.text}
                          </Typography>
                        </Box>
                      ))}
                    </Paper>
                  </Grid>
                )}

                {/* Recommandations à court terme */}
                {recommendations.shortTerm.length > 0 && (
                  <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 2, backgroundColor: '#fff3e0', borderLeft: '4px solid #ff9800' }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#f57c00', mb: 1 }}>
                        📅 {t('Short-term Actions (1-4 weeks)')}
                      </Typography>
                      {recommendations.shortTerm.map((rec, index) => (
                        <Box key={index} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                          {rec.icon}
                          <Typography variant="body2" sx={{ ml: 1 }}>
                            {rec.text}
                          </Typography>
                        </Box>
                      ))}
                    </Paper>
                  </Grid>
                )}

                {/* Recommandations médicales */}
                {recommendations.medical.length > 0 && (
                  <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 2, backgroundColor: '#e3f2fd', borderLeft: '4px solid #2196f3' }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#1976d2', mb: 1 }}>
                        🏥 {t('Medical Recommendations')}
                      </Typography>
                      {recommendations.medical.map((rec, index) => (
                        <Box key={index} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                          {rec.icon}
                          <Typography variant="body2" sx={{ ml: 1 }}>
                            {rec.text}
                          </Typography>
                        </Box>
                      ))}
                    </Paper>
                  </Grid>
                )}

                {/* Recommandations de style de vie */}
                <Grid item xs={12}>
                  <Paper sx={{ p: 2, backgroundColor: '#e8f5e9', borderLeft: '4px solid #4caf50' }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#2e7d32', mb: 1 }}>
                      🌱 {t('Lifestyle Improvement Recommendations')}
                    </Typography>
                    {recommendations.lifestyle.map((rec, index) => (
                      <Box key={index} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        {rec.icon}
                        <Typography variant="body2" sx={{ ml: 1 }}>
                          {rec.text}
                        </Typography>
                      </Box>
                    ))}

                    {/* Recommandations générales selon le risque */}
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
                      {t('General Health Guidelines')}:
                    </Typography>
                    <Box component="ul" sx={{ pl: 2, m: 0 }}>
                      {riskProfile.priority >= 4 && (
                        <>
                          <li><Typography variant="body2">{t('Schedule immediate consultation with an endocrinologist')}</Typography></li>
                          <li><Typography variant="body2">{t('Daily blood glucose monitoring')}</Typography></li>
                          <li><Typography variant="body2">{t('Consider medication therapy as prescribed')}</Typography></li>
                        </>
                      )}
                      {riskProfile.priority >= 3 && riskProfile.priority < 4 && (
                        <>
                          <li><Typography variant="body2">{t('Regular medical check-ups every 3-6 months')}</Typography></li>
                          <li><Typography variant="body2">{t('Blood glucose testing every 3 months')}</Typography></li>
                          <li><Typography variant="body2">{t('Weight management and exercise program')}</Typography></li>
                        </>
                      )}
                      {riskProfile.priority <= 2 && (
                        <>
                          <li><Typography variant="body2">{t('Annual health screening')}</Typography></li>
                          <li><Typography variant="body2">{t('Maintain healthy lifestyle habits')}</Typography></li>
                          <li><Typography variant="body2">{t('Regular physical activity')}</Typography></li>
                        </>
                      )}
                      <li><Typography variant="body2">{t('Balanced diet rich in vegetables, fruits, and whole grains')}</Typography></li>
                      <li><Typography variant="body2">{t('Stress management and adequate sleep')}</Typography></li>
                      <li><Typography variant="body2">{t('Avoid smoking and limit alcohol consumption')}</Typography></li>
                    </Box>
                  </Paper>
                </Grid>
              </Grid>

              {/* Message de prévention */}
              <Alert severity="info" sx={{ mt: 2 }}>
                <Typography variant="body2">
                  <strong>{t('Important')}:</strong> {t('This AI analysis is for informational purposes only and does not replace professional medical advice. Always consult with healthcare professionals for proper diagnosis and treatment.')}
                </Typography>
              </Alert>
            </CardContent>
          </Card>
        </>
      ) : (
        <Paper elevation={3} sx={{ p: 3, textAlign: 'center', backgroundColor: '#f5f5f5' }}>
          <Info sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
          <Typography variant="h6" gutterBottom>
            {t('No Prediction Yet')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('Fill in the patient information and click Predict to see results.')}
          </Typography>
        </Paper>
      )}
    </Box>
  );
};

export default ResultCard;
