import os
import django
import json
from uuid import UUID

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend_django.settings')
django.setup()

from .models import Patient, Prediction

def validate_prediction_data(data):
    """
    Validate the prediction data JSON.
    """
    required_fields = ['id', 'nom', 'prenom', 'age', 'sexe', 'glucose', 'imc', 'tension_sys', 'tension_dia', 'antecedents', 'prediction']
    for field in required_fields:
        if field not in data:
            raise ValueError(f"Missing required field: {field}")

    # Validate types
    if not isinstance(data['id'], str):
        raise ValueError("id must be a string")
    try:
        UUID(data['id'])
    except ValueError:
        raise ValueError("id must be a valid UUID")

    if not isinstance(data['nom'], str) or not data['nom']:
        raise ValueError("nom must be a non-empty string")
    if not isinstance(data['prenom'], str) or not data['prenom']:
        raise ValueError("prenom must be a non-empty string")
    if not isinstance(data['age'], int) or data['age'] < 0:
        raise ValueError("age must be a non-negative integer")
    if data['sexe'] not in ['M', 'F']:
        raise ValueError("sexe must be 'M' or 'F'")
    if not isinstance(data['glucose'], (int, float)) or data['glucose'] < 0:
        raise ValueError("glucose must be a non-negative number")
    if not isinstance(data['imc'], (int, float)) or data['imc'] < 0:
        raise ValueError("imc must be a non-negative number")
    if not isinstance(data['tension_sys'], (int, float)) or data['tension_sys'] < 0:
        raise ValueError("tension_sys must be a non-negative number")
    if not isinstance(data['tension_dia'], (int, float)) or data['tension_dia'] < 0:
        raise ValueError("tension_dia must be a non-negative number")
    if not isinstance(data['antecedents'], str):
        raise ValueError("antecedents must be a string")
    if data['prediction'] not in ['Faible', 'Moyen', 'Élevé']:
        raise ValueError("prediction must be 'Faible', 'Moyen', or 'Élevé'")

def insert_prediction_data(data):
    """
    Insert the prediction data into the database.
    """
    validate_prediction_data(data)

    # Map prediction to values
    prediction_mapping = {
        'Faible': {'risque': 0.0, 'prediction': 0},
        'Moyen': {'risque': 0.5, 'prediction': 1},
        'Élevé': {'risque': 1.0, 'prediction': 1}
    }
    pred_info = prediction_mapping[data['prediction']]

    # Create Patient
    patient = Patient.objects.create(
        id=data['id'],
        nom=data['nom'],
        prenom=data['prenom'],
        age=data['age'],
        sexe=data['sexe'],
        glucose=data['glucose'],
        imc=data['imc'],
        tension_sys=data['tension_sys'],
        tension_dia=data['tension_dia'],
        antecedents=data['antecedents'],
        prediction=pred_info['prediction']
    )

    # Create Prediction
    prediction = Prediction.objects.create(
        id_patient=patient,
        risque=pred_info['risque'],
        niveau_risque=data['prediction'],
        shap_values={},  # Default empty dict
        confidence=0.0  # Default
    )

    return patient, prediction

if __name__ == '__main__':
    # Example usage with the provided data
    data = {
        "id": "b5d9815c-992d-4e74-a8f1-1e3bce62bd01",
        "nom": "Randria",
        "prenom": "Fara",
        "age": 34,
        "sexe": "F",
        "glucose": 92,
        "imc": 22.8,
        "tension_sys": 118,
        "tension_dia": 74,
        "antecedents": "Aucun",
        "prediction": "Faible"
    }

    try:
        patient, prediction = insert_prediction_data(data)
        print(f"Successfully inserted patient {patient} and prediction {prediction}")
    except Exception as e:
        print(f"Error: {e}")
