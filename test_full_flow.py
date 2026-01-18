#!/usr/bin/env python3
"""
Test script to verify the complete automatic saving flow:
1. Frontend calls FastAPI for prediction
2. Frontend automatically calls Django backend to save to PostgreSQL
3. Verify data is saved correctly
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

def test_full_flow():
    """Test the complete prediction and automatic saving flow"""
    print("🔍 Testing complete automatic database saving flow...")

    # Test data
    test_patient = {
        'nom': 'TestAutoSave',
        'prenom': 'Flow',
        'glucose': 150.0,
        'imc': 30.0,
        'tension_sys': 140.0,
        'tension_dia': 90.0,
        'age': 50,
        'sexe': 'M',
        'antecedents': 'Test flow'
    }

    # Count before
    patients_before = Patient.objects.count()
    predictions_before = Prediction.objects.count()

    print(f"📊 Before: {patients_before} patients, {predictions_before} predictions")

    try:
        # Step 1: Call Django backend prediction endpoint (simulating frontend)
        print("📤 Calling Django prediction endpoint...")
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
            print(f"   Confidence: {result['confiance']}")
            print(f"   Prediction ID: {result['id_pred']}")
        else:
            print(f"❌ Django prediction failed: {response.status_code}")
            print(f"   Response: {response.text}")
            return False

        # Step 2: Verify database was updated
        time.sleep(1)  # Allow time for DB operations

        patients_after = Patient.objects.count()
        predictions_after = Prediction.objects.count()

        print(f"📊 After: {patients_after} patients, {predictions_after} predictions")

        if predictions_after > predictions_before:
            print("✅ Database prediction count increased!")
        else:
            print("❌ Database prediction count did not increase!")
            return False

        # Step 3: Verify the latest prediction
        latest_prediction = Prediction.objects.order_by('-date_pred').first()
        if latest_prediction:
            print("✅ Latest prediction found:")
            print(f"   Patient: {latest_prediction.id_patient.nom} {latest_prediction.id_patient.prenom}")
            print(f"   Risk: {latest_prediction.risque} ({latest_prediction.niveau_risque})")
            print(f"   Confidence: {latest_prediction.confiance}")
            print(f"   Date: {latest_prediction.date_pred}")

            # Verify SHAP values exist
            if latest_prediction.shap_values:
                print("✅ SHAP values saved successfully")
            else:
                print("❌ SHAP values missing!")
                return False
        else:
            print("❌ No latest prediction found!")
            return False

        # Step 4: Test error handling - simulate Django server down
        print("🔧 Testing error handling (simulating Django server down)...")

        # Temporarily change URL to non-existent endpoint
        try:
            error_response = requests.post(
                'http://localhost:8000/api/patients/predictions/predict/',
                json=test_patient,
                headers={'Content-Type': 'application/json'},
                timeout=5
            )
            print("❌ Error handling test failed - should have timed out")
            return False
        except requests.exceptions.RequestException as e:
            print(f"✅ Error handling works: {type(e).__name__}")

        print("🎉 All tests passed! Automatic saving to PostgreSQL is working correctly.")
        return True

    except Exception as e:
        print(f"❌ Test failed with error: {e}")
        return False

if __name__ == "__main__":
    success = test_full_flow()
    sys.exit(0 if success else 1)
