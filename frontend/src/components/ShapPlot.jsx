import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Paper,
  LinearProgress,
} from '@mui/material';
import Plot from 'react-plotly.js';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { useLanguage } from '../contexts/LanguageContext';

const ShapPlot = ({ shapValues, patientData, responseData }) => {
  const { t } = useLanguage();

  if (!shapValues || shapValues.length === 0) {
    return (
      <Card elevation={3} sx={{ mt: 2 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            {t('SHAP Feature Importance Analysis')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('No SHAP values available. Please run a prediction first.')}
          </Typography>
        </CardContent>
      </Card>
    );
  }

  // Étape 7 : Explication SHAP
  // Trier les valeurs SHAP par importance (valeur absolue)
  const sortedValues = [...shapValues].sort((a, b) => Math.abs(b.value) - Math.abs(a.value));

  // Traductions pour les noms de features
  const featureLabels = {
    glucose: t('Glucose Level'),
    imc: t('Body Mass Index'),
    tension_sys: t('Systolic Pressure'),
    tension_dia: t('Diastolic Pressure'),
    age: t('Age'),
    sexe: t('Sex'),
  };

  return (
    <Box>
      {/* Étape 10 : Affichage du graphique SHAP */}
      <Card elevation={3} sx={{ mt: 2, mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <TrendingUpIcon sx={{ mr: 1, color: '#2196f3' }} />
            <Typography variant="h6">
              {t('SHAP Feature Importance Analysis')}
            </Typography>
          </Box>
          
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {t('Shows how much each feature contributed to the prediction')}
          </Typography>

          <Box sx={{ width: '100%', height: 400 }}>
            <Plot
              data={[{
                type: 'bar',
                orientation: 'h',
                x: sortedValues.map(item => Math.abs(item.value)),
                y: sortedValues.map(item => featureLabels[item.feature] || item.feature),
                marker: {
                  color: sortedValues.map(item => item.value > 0 ? '#ff6b6b' : '#4ecdc4'),
                },
                text: sortedValues.map(item => Math.abs(item.value).toFixed(4)),
                textposition: 'outside',
                hovertemplate: '<b>%{y}</b><br>Impact: %{text}<extra></extra>',
              }]}
              layout={{
                title: {
                  text: t('Feature Contribution to Prediction'),
                  font: { size: 14 }
                },
                xaxis: {
                  title: t('Absolute SHAP Value'),
                },
                yaxis: {
                  title: t('Features'),
                  automargin: true,
                },
                margin: {
                  l: 150,
                  r: 100,
                  t: 50,
                  b: 50,
                },
                height: 400,
                paper_bgcolor: 'rgba(0,0,0,0)',
                plot_bgcolor: 'rgba(240,240,240,0.5)',
              }}
              style={{ width: '100%', height: '100%' }}
              useResizeHandler={true}
              responsive={true}
            />
          </Box>
        </CardContent>
      </Card>



      {/* Liste détaillée des valeurs SHAP */}
      <Card elevation={3}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            {t('Feature Contribution Details')}
          </Typography>
          
          {sortedValues.map((item, index) => (
            <Paper key={index} sx={{ p: 2, mb: 2, backgroundColor: '#f5f5f5' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                  {featureLabels[item.feature] || item.feature}
                </Typography>
                <Typography 
                  variant="subtitle2" 
                  sx={{ 
                    color: item.value > 0 ? '#d32f2f' : '#388e3c',
                    fontWeight: 'bold'
                  }}
                >
                  {item.value > 0 ? '+' : ''}{item.value.toFixed(4)}
                </Typography>
              </Box>
              
              <LinearProgress
                variant="determinate"
                value={Math.min(Math.abs(item.value) * 100, 100)}
                color={item.value > 0 ? 'error' : 'success'}
                sx={{ height: 8, borderRadius: 4 }}
              />
              
              <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                {item.value > 0 
                  ? t('Increases diabetes risk') 
                  : t('Decreases diabetes risk')}
              </Typography>
            </Paper>
          ))}

          <Typography variant="body2" color="text.secondary" sx={{ mt: 3, p: 2, backgroundColor: '#e3f2fd', borderRadius: 1 }}>
            <strong>💡 {t('Interpretation')}:</strong> {t('Red bars indicate factors increasing diabetes risk, while green bars indicate protective factors.')}
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ShapPlot;
