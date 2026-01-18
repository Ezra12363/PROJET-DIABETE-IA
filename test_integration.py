#!/usr/bin/env python
"""Integration test for the diabetes prediction system"""
import sys
import os
import time
import requests
import json

# Set Django settings
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend_django.settings')

sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend_django'))
sys.path.insert(0, os.path.dirname(__file__))

import django
django.setup()

from backend_django.patients.models import Patient, Prediction

def test_predictions_api():
    """Test the predictions API endpoint"""
    print("=" * 60)
    print("Testing Predictions API Endpoint")
    print("=" * 60)
    
    time.sleep(3)  # Wait for servers to be ready
    
    try:
        # Test GET all predictions
        response = requests.get('http://localhost:8000/api/patients/predictions/')
        print(f"\n✅ GET /api/patients/predictions/")
        print(f"   Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"   Total predictions: {data.get('count', 0)}")
            
            if data.get('results'):
                print(f"\n📊 Sample Prediction:")
                pred = data['results'][0]
                print(f"   ID: {pred.get('id')}")
                print(f"   Patient: {pred.get('patient')}")
                print(f"   Risk: {pred.get('risque')}")
                print(f"   Level: {pred.get('niveau_risque')}")
                print(f"   Date: {pred.get('date_pred')}")
        else:
            print(f"   Error: {response.text}")
        
        # Test creating a prediction via FastAPI
        print(f"\n✅ POST /predict (FastAPI)")
        patient_data = {
            "glucose": 110.5,
            "imc": 26.0,
            "tension_sys": 130.0,
            "tension_dia": 85.0,
            "age": 40,
            "sexe": "M",
            "nom": "TestUser",
            "prenom": "FastAPI"
        }
        
        response = requests.post('http://localhost:8001/predict', json=patient_data)
        print(f"   Status: {response.status_code}")
        
        if response.status_code == 200:
            pred_result = response.json()
            print(f"   Prediction: {pred_result.get('prediction')}")
            print(f"   Risk Level: {pred_result.get('risk_level')}")
            print(f"   Confidence: {pred_result.get('confidence')}")
        else:
            print(f"   Error: {response.text}")
        
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == '__main__':
    test_predictions_api()
