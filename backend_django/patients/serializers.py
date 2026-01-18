from rest_framework import serializers
from .models import Patient, Prediction

class PatientSerializer(serializers.ModelSerializer):
    """Serializer pour le modèle Patient"""
    class Meta:
        model = Patient
        fields = [
            'id', 'nom', 'prenom', 'age', 'sexe', 'glucose', 'imc', 
            'tension_sys', 'tension_dia', 'antecedents', 'prediction', 
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
        extra_kwargs = {
            'nom': {'required': True},
            'prenom': {'required': True},
            'age': {'required': True},
            'sexe': {'required': False, 'default': 'M'},
            'glucose': {'required': True},
            'imc': {'required': True},
            'tension_sys': {'required': True},
            'tension_dia': {'required': True},
            'antecedents': {'required': False, 'allow_blank': True},
            'prediction': {'required': False, 'allow_null': True},
        }

class PredictionSerializer(serializers.ModelSerializer):
    """Serializer pour le modèle Prediction"""
    patient_nom = serializers.CharField(source='id_patient.nom', read_only=True)
    patient_prenom = serializers.CharField(source='id_patient.prenom', read_only=True)

    class Meta:
        model = Prediction
        fields = [
            'id_pred', 'id_patient', 'patient_nom', 'patient_prenom',
            'risque', 'niveau_risque', 'shap_values', 'confiance', 'antecedents', 'date_pred'
        ]
        read_only_fields = ['id_pred', 'date_pred']
