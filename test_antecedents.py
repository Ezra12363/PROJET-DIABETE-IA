#!/usr/bin/env python3
"""
Test script to verify that antecedents are properly saved in predictions to PostgreSQL
"""

import requests
import json
import time
import sys
import os

# Add backend_django to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend_django'))

# Django settings
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend_django.settings')

import django
django.setup()

from patients.models import Patient, Prediction

def test_antecedents_saving():
    """Test that antecedents are properly saved in predictions"""
    print("🔍 Testing antecedents saving in predictions...")

    # Test data with antecedents
    test_patient = {
        'nom': 'TestAntecedents',
        'prenom': 'Patient',
        'glucose': 160.0,
        'imc': 32.0,
        'tension_sys': 150.0,
        'tension_dia': 95.0,
        'age': 55,
        'sexe': 'F',
        'antecedents': 'Diabète familial, hypertension, cholestérol élevé'
    }

    # Count before
    predictions_before = Prediction.objects.count()

    try:
        # Call Django prediction endpoint
        print("📤 Calling Django prediction endpoint with antecedents...")
        response = requests.post(
            'http://localhost:8000/api/patients/predictions/predict/',
            json=test_patient,
            headers={'Content-Type': 'application/json'},
            timeout=30
        )

        if response.status_code == 201:
            result = response.json()
            print("✅ Django prediction successful!")
            print(f"   Risk: {result['risque']} ({result['niveau_risque']})")
            print(f"   Prediction ID: {result['id_pred']}")
        else:
            print(f"❌ Django prediction failed: {response.status_code}")
            print(f"   Response: {response.text}")
            return False

        # Verify database was updated
        time.sleep(1)

        predictions_after = Prediction.objects.count()

        if predictions_after <= predictions_before:
            print("❌ No new prediction was created!")
            return False

        # Get the latest prediction
        latest_prediction = Prediction.objects.order_by('-date_pred').first()

        if latest_prediction:
            print("✅ Latest prediction found:")
            print(f"   Patient: {latest_prediction.id_patient.nom} {latest_prediction.id_patient.prenom}")
            print(f"   Risk: {latest_prediction.risque} ({latest_prediction.niveau_risque})")
            print(f"   Date: {latest_prediction.date_pred}")

            # Check if antecedents are saved
            if latest_prediction.antecedents:
                print(f"✅ Antecedents saved in prediction: '{latest_prediction.antecedents}'")
                if latest_prediction.antecedents == test_patient['antecedents']:
                    print("✅ Antecedents match exactly!")
                else:
                    print(f"⚠️  Antecedents differ: expected '{test_patient['antecedents']}', got '{latest_prediction.antecedents}'")
            else:
                print("❌ Antecedents field is empty in prediction!")
                return False

            # Also check patient antecedents
            if latest_prediction.id_patient.antecedents:
                print(f"✅ Patient antecedents: '{latest_prediction.id_patient.antecedents}'")
            else:
                print("⚠️  Patient antecedents field is empty")

            return True
        else:
            print("❌ No latest prediction found!")
            return False

    except Exception as e:
        print(f"❌ Test failed with error: {e}")
        return False

if __name__ == "__main__":
    success = test_antecedents_saving()
    print("\n" + "="*50)
    if success:
        print("🎉 SUCCESS: Antecedents are properly saved in predictions!")
    else:
        print("❌ FAILURE: Antecedents saving test failed!")
    print("="*50)
    sys.exit(0 if success else 1)
