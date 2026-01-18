#!/usr/bin/env python
import os
import django
import json
from datetime import datetime

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend_django.settings')
django.setup()

from patients.models import Prediction, Patient

print("=" * 80)
print("CRÉATION D'UNE PRÉDICTION DE TEST")
print("=" * 80)

# Créer un patient de test
patient, created = Patient.objects.get_or_create(
    nom="Dupont",
    prenom="Jean",
    defaults={
        'age': 45,
        'sexe': 'M',
        'glucose': 120.5,
        'imc': 28.3,
        'tension_sys': 135.0,
        'tension_dia': 85.0,
        'antecedents': 'Hypertension légère'
    }
)

action = "créé" if created else "récupéré"
print(f"\n✅ Patient {action}: {patient.prenom} {patient.nom}")
print(f"   ID: {patient.id}")

# Créer une prédiction de test
prediction = Prediction.objects.create(
    id_patient=patient,
    risque=0.72,  # 72% de risque
    niveau_risque='Élevé',
    shap_values={
        'glucose': 0.35,
        'imc': 0.22,
        'tension_sys': 0.18,
        'tension_dia': 0.12,
        'age': 0.08
    },
    confiance=0.85
)

print(f"\n✅ Prédiction créée avec succès!")
print(f"   ID Prédiction: {prediction.id_pred}")
print(f"   Risque: {prediction.risque:.4f} ({prediction.niveau_risque})")
print(f"   Confiance: {prediction.confiance:.4f}")
print(f"   Date: {prediction.date_pred}")
print(f"   SHAP Values: {json.dumps(prediction.shap_values, indent=2)}")

print("\n" + "=" * 80)
print("VÉRIFICATION DANS LA BASE DE DONNÉES")
print("=" * 80)

# Vérifier l'enregistrement
all_predictions = Prediction.objects.all()
print(f"\n✅ Total de prédictions en base: {all_predictions.count()}")

for pred in all_predictions.order_by('-date_pred'):
    print(f"\n📊 ID Prédiction: {pred.id_pred}")
    print(f"   Patient: {pred.id_patient.prenom} {pred.id_patient.nom}")
    print(f"   Risque: {pred.risque:.4f}")
    print(f"   Niveau: {pred.niveau_risque}")
    print(f"   Confiance: {pred.confiance:.4f}")
    print(f"   Date: {pred.date_pred}")
    print(f"   ID Patient (FK): {pred.id_patient_id}")

print("\n" + "=" * 80)
