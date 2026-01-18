#!/usr/bin/env python3
"""
Simple script to check if antecedents are saved in the latest prediction
"""

import os
import sys
import django

# Add backend_django to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend_django'))

# Django settings
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend_django.settings')
django.setup()

from patients.models import Prediction

def check_latest_prediction():
    """Check the latest prediction and its antecedents"""
    try:
        latest = Prediction.objects.order_by('-date_pred').first()
        if latest:
            print(f"Latest prediction: {latest}")
            print(f"Prediction ID: {latest.id_pred}")
            print(f"Patient: {latest.id_patient.nom} {latest.id_patient.prenom}")
            print(f"Risk: {latest.risque} ({latest.niveau_risque})")
            print(f"Date: {latest.date_pred}")
            print(f"Prediction antecedents: '{latest.antecedents}'")
            print(f"Patient antecedents: '{latest.id_patient.antecedents}'")

            if latest.antecedents:
                print("✅ SUCCESS: Antecedents are saved in the prediction!")
                return True
            else:
                print("❌ FAILURE: Antecedents field is empty in prediction!")
                return False
        else:
            print("❌ No predictions found!")
            return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

if __name__ == "__main__":
    success = check_latest_prediction()
    sys.exit(0 if success else 1)
