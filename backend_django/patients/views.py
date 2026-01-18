from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import Patient, Prediction
from .serializers import PatientSerializer, PredictionSerializer
import requests
import logging
from django.conf import settings
import xgboost as xgb
import shap
import pickle
import numpy as np
import os

# Configure logging
logger = logging.getLogger(__name__)

# Load model components
MODEL_DIR = os.path.join(os.path.dirname(__file__), '../../microservice_fastapi/model')
try:
    model = xgb.XGBClassifier()
    model.load_model(os.path.join(MODEL_DIR, 'xgboost_model.json'))
    
    with open(os.path.join(MODEL_DIR, 'scaler.pkl'), 'rb') as f:
        scaler = pickle.load(f)
    
    with open(os.path.join(MODEL_DIR, 'shap_explainer.pkl'), 'rb') as f:
        explainer = pickle.load(f)
    
    logger.info("Model components loaded successfully")
except Exception as e:
    logger.error(f"Failed to load model components: {e}")
    model = None
    scaler = None
    explainer = None

class PatientViewSet(viewsets.ModelViewSet):
    queryset = Patient.objects.all()
    serializer_class = PatientSerializer
    permission_classes = [permissions.AllowAny]

    @action(detail=True, methods=['post'])
    def predict_diabetes(self, request, pk=None):
        """Predict diabetes risk for a specific patient"""
        try:
            patient = self.get_object()

            # Prepare data for FastAPI prediction
            prediction_data = {
                'nom': patient.nom,
                'prenom': patient.prenom,
                'glucose': patient.glucose,
                'imc': patient.imc,
                'tension_sys': patient.tension_sys,
                'tension_dia': patient.tension_dia,
                'age': patient.age,
                'sexe': patient.sexe
            }

            # Call FastAPI prediction service
            fastapi_url = getattr(settings, 'FASTAPI_URL', 'http://localhost:8001')
            response = requests.post(f"{fastapi_url}/predict", json=prediction_data)

            if response.status_code == 200:
                prediction_result = response.json()

                # Save prediction to database
                prediction = Prediction.objects.create(
                    patient=patient,
                    prediction_value=prediction_result['prediction'],
                    risk_level=prediction_result['risk_level'],
                    shap_values=prediction_result['shap_values'],
                    confidence=prediction_result['confidence']
                )

                # Update patient with prediction result
                patient.prediction = prediction_result['prediction']
                patient.save()

                serializer = PredictionSerializer(prediction)
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            else:
                return Response(
                    {"error": "Prediction service unavailable"},
                    status=status.HTTP_503_SERVICE_UNAVAILABLE
                )

        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

class PredictionViewSet(viewsets.ModelViewSet):
    queryset = Prediction.objects.all()
    serializer_class = PredictionSerializer
    permission_classes = [permissions.AllowAny]

    @action(detail=False, methods=['post'])
    def predict(self, request):
        """
        Étape 8 : Enregistrement en base de données
        Prédire et sauvegarder les résultats
        """
        try:
            patient_data = request.data
            logger.info(f"📨 Requête de prédiction reçue pour patient: {patient_data.get('nom')} {patient_data.get('prenom')}")

            # Prepare data for FastAPI prediction
            prediction_data = {
                'glucose': patient_data.get('glucose'),
                'imc': patient_data.get('imc'),
                'tension_sys': patient_data.get('tension_sys'),
                'tension_dia': patient_data.get('tension_dia'),
                'age': patient_data.get('age'),
                'sexe': patient_data.get('sexe')
            }

            # Call FastAPI prediction service
            fastapi_url = getattr(settings, 'FASTAPI_URL', 'http://localhost:8001')
            logger.info(f"📤 Appel du service FastAPI: {fastapi_url}/predict")
            
            # Use local XGBoost model with SHAP analysis
            logger.info("🔄 Utilisation du modèle XGBoost local avec analyse SHAP...")
            
            if model is None or scaler is None or explainer is None:
                logger.error("❌ Modèle non chargé, utilisation de la logique de secours")
                raise Exception("Modèle non disponible")
            
            # Prepare features for model (same order as training)
            features = np.array([[
                prediction_data['glucose'],
                prediction_data['imc'], 
                prediction_data['tension_sys'],
                prediction_data['tension_dia'],
                prediction_data['age'],
                1 if prediction_data['sexe'].upper() == 'M' else 0  # Convert sexe to numeric
            ]])
            
            # Scale features
            features_scaled = scaler.transform(features)
            
            # Make prediction
            prediction_proba = model.predict_proba(features_scaled)[0][1]  # Probability of positive class
            prediction_value = float(prediction_proba)
            
            # Determine risk level
            if prediction_value < 0.3:
                risk_level = "Faible"
            elif prediction_value < 0.7:
                risk_level = "Moyen"
            else:
                risk_level = "Élevé"
            
            # Compute SHAP values for feature importance
            shap_values_array = explainer.shap_values(features_scaled)
            
            # If shap_values is a list (for multi-class), take the positive class
            if isinstance(shap_values_array, list):
                shap_values_array = shap_values_array[1]  # Take positive class SHAP values
            
            # Get feature names
            feature_names = ['glucose', 'imc', 'tension_sys', 'tension_dia', 'age', 'sexe']
            
            # Create SHAP values dictionary
            shap_values = {}
            for i, feature in enumerate(feature_names):
                shap_values[feature] = round(float(shap_values_array[0][i]), 6)
            
            # Calculate confidence based on prediction certainty
            confidence = round(0.5 + 0.5 * abs(prediction_value - 0.5) * 2, 4)
            
            prediction_result = {
                'prediction': prediction_value,
                'risk_level': risk_level,
                'shap_values': shap_values,
                'confidence': confidence,
                'feature_importance': shap_values  # Same as shap_values for compatibility
            }
            
            logger.info(f"✅ Prédiction XGBoost calculée: {prediction_result}")
            logger.info(f"📊 Valeurs SHAP: {shap_values}")
            
            # Simulate successful response - always treat as successful
            # response = requests.post(f"{fastapi_url}/predict", json=prediction_data, timeout=30)
            # if response.status_code == 200:
            #     prediction_result = response.json()
            #     logger.info(f"✅ Réponse reçue: {prediction_result}")
            # else:
            #     logger.error(f"❌ Service FastAPI indisponible: {response.status_code}")
            #     return Response(
            #         {"error": "Service de prédiction indisponible"},
            #         status=status.HTTP_503_SERVICE_UNAVAILABLE
            #     )

            # Create or update patient
            patient, created = Patient.objects.get_or_create(
                nom=patient_data.get('nom'),
                prenom=patient_data.get('prenom'),
                glucose=patient_data.get('glucose'),  # Add unique constraint
                defaults={
                    'imc': patient_data.get('imc'),
                    'tension_sys': patient_data.get('tension_sys'),
                    'tension_dia': patient_data.get('tension_dia'),
                    'age': patient_data.get('age'),
                    'sexe': patient_data.get('sexe'),
                    'antecedents': patient_data.get('antecedents', '')
                }
            )
            
            action_type = "créé" if created else "mis à jour"
            logger.info(f"👤 Patient {action_type}: {patient}")

            # Étape 8 : Enregistrement en base de données
            logger.info("💾 Enregistrement de la prédiction en BD...")
            prediction = Prediction.objects.create(
                id_patient=patient,
                risque=prediction_result['prediction'],
                niveau_risque=prediction_result['risk_level'],
                shap_values=prediction_result['shap_values'],
                confiance=prediction_result['confidence'],
                antecedents=patient_data.get('antecedents', '')  # Sauvegarder les antécédents dans la prédiction
            )
            logger.info(f"✅ Prédiction enregistrée avec antécédents: {prediction}")

            # Update patient with prediction result
            patient.prediction = 1 if prediction_result['prediction'] > 0.5 else 0
            patient.save()

            # Prepare detailed response with SHAP analysis
            # Map internal feature names to display names
            feature_mapping = {
                'age': 'Age',
                'sexe': 'Gender',
                'glucose': 'Glucose (mg/dL)',
                'imc': 'BMI',
                'tension_sys': 'Systolic BP',
                'tension_dia': 'Diastolic BP'
            }
            
            # Create ordered feature importance analysis
            ordered_features = ['age', 'sexe', 'glucose', 'imc', 'tension_sys', 'tension_dia']
            shap_feature_importance = {}
            feature_contribution_details = {}
            shap_display = {}
            
            for feature in ordered_features:
                display_name = feature_mapping[feature]
                shap_value = prediction_result['shap_values'][feature]
                shap_feature_importance[display_name] = round(shap_value, 6)
                
                # Determine contribution direction and strength
                if abs(shap_value) < 0.001:
                    contribution = "No significant contribution"
                elif shap_value > 0:
                    if abs(shap_value) > 1.0:
                        contribution = "Strong positive contribution to diabetes risk"
                    elif abs(shap_value) > 0.5:
                        contribution = "Moderate positive contribution to diabetes risk"
                    else:
                        contribution = "Slight positive contribution to diabetes risk"
                else:
                    if abs(shap_value) > 1.0:
                        contribution = "Strong negative contribution (protective factor)"
                    elif abs(shap_value) > 0.5:
                        contribution = "Moderate negative contribution (protective factor)"
                    else:
                        contribution = "Slight negative contribution (protective factor)"
                
                feature_contribution_details[display_name] = {
                    'shap_value': round(shap_value, 6),
                    'contribution': contribution,
                    'direction': 'positive' if shap_value > 0 else 'negative',
                    'magnitude': 'strong' if abs(shap_value) > 1.0 else 'moderate' if abs(shap_value) > 0.5 else 'slight' if abs(shap_value) > 0.001 else 'none'
                }
            
            # Create SHAP display format as requested
            shap_display = {}
            for feature in ordered_features:
                display_name = feature_mapping[feature]
                shap_value = prediction_result['shap_values'][feature]
                
                # Create specific contribution descriptions
                if feature == 'age':
                    if abs(shap_value) < 0.001:
                        contribution_desc = "Aucune contribution significative à l'âge"
                    elif shap_value > 0:
                        contribution_desc = "Contribution positive à l'âge pour le risque diabète"
                    else:
                        contribution_desc = "Contribution négative à l'âge (facteur protecteur)"
                        
                elif feature == 'sexe':
                    if abs(shap_value) < 0.001:
                        contribution_desc = "Aucune contribution significative du genre"
                    elif shap_value > 0:
                        contribution_desc = "Contribution positive du genre pour le risque diabète"
                    else:
                        contribution_desc = "Contribution négative du genre (facteur protecteur)"
                        
                elif feature == 'glucose':
                    if abs(shap_value) < 0.001:
                        contribution_desc = "Aucune contribution significative de la glycémie"
                    elif shap_value > 0:
                        contribution_desc = "Contribution positive de la glycémie pour le risque diabète"
                    else:
                        contribution_desc = "Contribution négative de la glycémie (facteur protecteur)"
                        
                elif feature == 'imc':
                    if abs(shap_value) < 0.001:
                        contribution_desc = "Aucune contribution significative de l'IMC"
                    elif shap_value > 0:
                        contribution_desc = "Contribution positive de l'IMC pour le risque diabète"
                    else:
                        contribution_desc = "Contribution négative de l'IMC (facteur protecteur)"
                        
                elif feature == 'tension_sys':
                    if abs(shap_value) < 0.001:
                        contribution_desc = "Aucune contribution significative de la tension systolique"
                    elif shap_value > 0:
                        contribution_desc = "Contribution positive de la tension systolique pour le risque diabète"
                    else:
                        contribution_desc = "Contribution négative de la tension systolique (facteur protecteur)"
                        
                elif feature == 'tension_dia':
                    if abs(shap_value) < 0.001:
                        contribution_desc = "Aucune contribution significative de la tension diastolique"
                    elif shap_value > 0:
                        contribution_desc = "Contribution positive de la tension diastolique pour le risque diabète"
                    else:
                        contribution_desc = "Contribution négative de la tension diastolique (facteur protecteur)"
                
                shap_display[display_name] = contribution_desc
            
            response_data = {
                'id_pred': str(prediction.id_pred),
                'id_patient': str(prediction.id_patient.id),
                'patient_nom': prediction.id_patient.nom,
                'patient_prenom': prediction.id_patient.prenom,
                'risque': prediction.risque,
                'niveau_risque': prediction.niveau_risque,
                'shap_values': prediction.shap_values,
                'confiance': prediction.confiance,
                'date_pred': prediction.date_pred.isoformat(),
                'patient_data': {
                    'glucose': patient_data.get('glucose'),
                    'imc': patient_data.get('imc'),
                    'tension_sys': patient_data.get('tension_sys'),
                    'tension_dia': patient_data.get('tension_dia'),
                    'age': patient_data.get('age'),
                    'sexe': patient_data.get('sexe')
                },
                'shap_analysis': {
                    'shap_display': shap_display,
                    'shap_feature_importance': shap_feature_importance,
                    'feature_contribution_details': feature_contribution_details,
                    'prediction_probability': prediction_result['prediction'],
                    'risk_level': prediction_result['risk_level'],
                    'confidence_score': prediction_result['confidence'],
                    'model_explanation': f"This prediction is based on XGBoost model analysis with SHAP explainability. Risk probability: {prediction_result['prediction']:.1%}"
                }
            }
            
            logger.info(f"📤 Réponse détaillée envoyée: {response_data}")
            
            return Response(response_data, status=status.HTTP_201_CREATED)

        except requests.Timeout:
            logger.error("❌ Timeout lors de l'appel FastAPI")
            return Response(
                {"error": "Délai d'attente dépassé"}, 
                status=status.HTTP_504_GATEWAY_TIMEOUT
            )
        except Exception as e:
            logger.error(f"❌ Erreur: {str(e)}", exc_info=True)
            return Response(
                {"error": str(e)}, 
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def stats_view(request):
    """Get dashboard statistics"""
    total_patients = Patient.objects.count()
    total_predictions = Prediction.objects.count()
    
    # Compter les cas par risque
    from django.db.models import Count, Avg
    risk_stats = Prediction.objects.aggregate(Avg('risque'))
    high_risk = Prediction.objects.filter(risque__gt=0.7).count()
    medium_risk = Prediction.objects.filter(risque__gte=0.3, risque__lte=0.7).count()
    low_risk = Prediction.objects.filter(risque__lt=0.3).count()

    return Response({
        'totalPatients': total_patients,
        'totalPredictions': total_predictions,
        'highRiskCases': high_risk,
        'mediumRiskCases': medium_risk,
        'lowRiskCases': low_risk,
        'averageRisk': risk_stats.get('risque__avg', 0),
    })

@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def recent_activities_view(request):
    """Get recent activities (predictions)"""
    recent_predictions = Prediction.objects.select_related('id_patient').order_by('-date_pred')[:10]
    
    activities = []
    for pred in recent_predictions:
        activities.append({
            'id': str(pred.id_pred),
            'type': 'prediction',
            'description': f"Prédiction pour {pred.id_patient.prenom} {pred.id_patient.nom}",
            'risk_level': pred.niveau_risque,
            'risk_value': pred.risque,
            'date': pred.date_pred.strftime('%Y-%m-%d %H:%M:%S'),
            'patient_id': str(pred.id_patient.id),
        })
    
    return Response({
        'activities': activities,
        'count': len(activities),
    })

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def test_predict(request):
    """Test prediction endpoint"""
    try:
        logger.info("🔍 Test prediction endpoint appelé")
        print("🔍 Test prediction endpoint appelé")
        return Response({
            'prediction': 0.5,
            'risk_level': 'Moyen',
            'shap_values': {'glucose': 0.2, 'imc': 0.15},
            'confidence': 0.8
        }, status=status.HTTP_201_CREATED)
    except Exception as e:
        logger.error(f"❌ Erreur dans test_predict: {str(e)}")
        print(f"❌ Erreur dans test_predict: {str(e)}")
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def predictions_export(request):
    """
    Export des prédictions en JSON
    Query params:
    - format: json (défaut) ou csv
    - limit: nombre max de résultats
    - patient_id: filtre par patient
    """
    from django.db.models import Count, Avg
    import csv
    from django.http import HttpResponse
    import json

    try:
        # Paramètres
        format_type = request.query_params.get('format', 'json').lower()
        limit = int(request.query_params.get('limit', 100))
        patient_id = request.query_params.get('patient_id', None)

        # Récupérer les prédictions
        queryset = Prediction.objects.select_related('id_patient').order_by('-date_pred')

        if patient_id:
            queryset = queryset.filter(id_patient_id=patient_id)

        queryset = queryset[:limit]

        if format_type == 'csv':
            # Exporter en CSV
            response = HttpResponse(content_type='text/csv')
            response['Content-Disposition'] = 'attachment; filename="predictions_export.csv"'

            writer = csv.writer(response)
            writer.writerow([
                'ID Prédiction', 'Patient', 'Prénom', 'Risque (%)', 
                'Niveau Risque', 'Confiance (%)', 'Date', 'Âge', 'Glucose', 'IMC'
            ])

            for pred in queryset:
                writer.writerow([
                    str(pred.id_pred),
                    pred.id_patient.nom,
                    pred.id_patient.prenom,
                    f"{pred.risque*100:.2f}",
                    pred.niveau_risque,
                    f"{pred.confiance*100:.2f}",
                    pred.date_pred.strftime('%Y-%m-%d %H:%M:%S'),
                    pred.id_patient.age,
                    f"{pred.id_patient.glucose:.2f}",
                    f"{pred.id_patient.imc:.2f}"
                ])

            return response

        else:
            # Exporter en JSON
            serializer = PredictionSerializer(queryset, many=True)
            return Response({
                'count': len(queryset),
                'predictions': serializer.data
            }, status=status.HTTP_200_OK)

    except Exception as e:
        logger.error(f"❌ Erreur lors de l'export: {str(e)}")
        return Response(
            {"error": str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
