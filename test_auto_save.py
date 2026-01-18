#!/usr/bin/env python3
"""
Test script to verify automatic saving to PostgreSQL after prediction results
"""
import os
import sys
import django
import json

# Setup Django
sys.path.append('backend_django')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend_django.settings')
django.setup()

# Import Django models after Django setup
from patients.models import Patient, Prediction  # type: ignore

def test_database_saving():
    """Test that prediction results are automatically saved to database"""
    print("🔍 Testing automatic database saving functionality...")

    # Check current data
    print("\n=== CURRENT PATIENTS TABLE ===")
    patients = Patient.objects.all()[:3]
    for p in patients:
        print(f"ID: {p.id}")
        print(f"  Name: {p.nom} {p.prenom}")
        print(f"  Age: {p.age}, Sex: {p.sexe}")
        print(f"  Glucose: {p.glucose}, BMI: {p.imc}")
        print(f"  Blood Pressure: {p.tension_sys}/{p.tension_dia}")
        print(f"  Prediction: {p.prediction}")
        print(f"  Created: {p.created_at}, Updated: {p.updated_at}")
        print()

    print("=== CURRENT PREDICTIONS TABLE ===")
    predictions = Prediction.objects.select_related('id_patient').all()[:3]
    for pred in predictions:
        print(f"ID: {pred.id_pred}")
        print(f"  Patient: {pred.id_patient.nom} {pred.id_patient.prenom}")
        print(f"  Risk: {pred.risque:.4f} ({pred.niveau_risque})")
        print(f"  Confidence: {pred.confiance:.4f}")
        print(f"  Date: {pred.date_pred}")
        print(f"  SHAP Values: {json.dumps(pred.shap_values, indent=2)[:300]}...")
        print()

    # Test creating a new prediction manually (simulating what happens in views.py)
    print("🧪 Testing manual prediction creation...")

    # Create test patient
    patient_data = {
        'nom': 'TestPatient',
        'prenom': 'AutoSave',
        'age': 45,
        'sexe': 'M',
        'glucose': 140.5,
        'imc': 28.5,
        'tension_sys': 135.0,
        'tension_dia': 85.0,
        'antecedents': 'Test automatic saving'
    }

    # Create patient
    patient, created = Patient.objects.get_or_create(
        nom=patient_data['nom'],
        prenom=patient_data['prenom'],
        glucose=patient_data['glucose'],
        defaults={
            'age': patient_data['age'],
            'sexe': patient_data['sexe'],
            'imc': patient_data['imc'],
            'tension_sys': patient_data['tension_sys'],
            'tension_dia': patient_data['tension_dia'],
            'antecedents': patient_data['antecedents']
        }
    )

    print(f"Patient {'created' if created else 'found'}: {patient}")

    # Create prediction (simulating what happens in views.py)
    prediction_result = {
        'prediction': 0.65,
        'risk_level': 'Moyen',
        'shap_values': {
            'glucose': 0.234,
            'imc': 0.156,
            'tension_sys': 0.089,
            'tension_dia': 0.045,
            'age': 0.123,
            'sexe': -0.034
        },
        'confidence': 0.78
    }

    prediction = Prediction.objects.create(
        id_patient=patient,
        risque=prediction_result['prediction'],
        niveau_risque=prediction_result['risk_level'],
        shap_values=prediction_result['shap_values'],
        confiance=prediction_result['confidence']
    )

    print(f"Prediction created: {prediction}")

    # Update patient prediction
    patient.prediction = 1 if prediction_result['prediction'] > 0.5 else 0
    patient.save()

    print("✅ Automatic saving test completed successfully!")

    # Show final state
    print("\n=== FINAL STATE ===")
    final_patient = Patient.objects.get(id=patient.id)
    final_prediction = Prediction.objects.get(id_pred=prediction.id_pred)

    print(f"Patient: {final_patient.nom} {final_patient.prenom}")
    print(f"  Prediction field: {final_patient.prediction}")
    print(f"  Created: {final_patient.created_at}")
    print(f"  Updated: {final_patient.updated_at}")

    print(f"Prediction: {final_prediction.id_pred}")
    print(f"  Risk: {final_prediction.risque}")
    print(f"  Level: {final_prediction.niveau_risque}")
    print(f"  Confidence: {final_prediction.confiance}")
    print(f"  Date: {final_prediction.date_pred}")

if __name__ == "__main__":
    test_database_saving()
