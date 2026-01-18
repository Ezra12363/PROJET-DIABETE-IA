#!/usr/bin/env python
import os
import django
import json

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend_django.settings')
django.setup()

from patients.models import Prediction, Patient

print("=" * 80)
print("CRÉATION D'UNE DEUXIÈME PRÉDICTION DE TEST")
print("=" * 80)

# Créer un deuxième patient
patient2, created = Patient.objects.get_or_create(
    nom="Bernard",
    prenom="Claude",
    defaults={
        'age': 38,
        'sexe': 'M',
        'glucose': 98.2,
        'imc': 24.5,
        'tension_sys': 120.0,
        'tension_dia': 78.0,
        'antecedents': 'Aucun'
    }
)

action = "créé" if created else "récupéré"
print(f"\n✅ Patient {action}: {patient2.prenom} {patient2.nom}")
print(f"   ID: {patient2.id}")

# Créer une prédiction (simulation de résultat FastAPI)
prediction2 = Prediction.objects.create(
    id_patient=patient2,
    risque=0.25,  # 25% de risque (Faible)
    niveau_risque='Faible',
    shap_values={
        'glucose': 0.08,
        'imc': 0.05,
        'tension_sys': 0.08,
        'tension_dia': 0.04,
        'age': 0.00
    },
    confiance=0.92
)

print(f"\n✅ Prédiction créée avec succès!")
print(f"   ID Prédiction: {prediction2.id_pred}")
print(f"   Risque: {prediction2.risque:.4f}")
print(f"   Niveau: {prediction2.niveau_risque}")
print(f"   Confiance: {prediction2.confiance:.4f}")
print(f"   Date: {prediction2.date_pred}")

print("\n" + "=" * 80)
print("✅ TOUTES LES PRÉDICTIONS ENREGISTRÉES EN POSTGRESQL")
print("=" * 80)

# Afficher toutes les prédictions
predictions = Prediction.objects.all().order_by('-date_pred')
print(f"\nTotal: {predictions.count()} prédiction(s)\n")

for i, pred in enumerate(predictions, 1):
    print(f"{i}. ID: {pred.id_pred}")
    print(f"   Patient: {pred.id_patient.prenom} {pred.id_patient.nom} ({pred.id_patient_id})")
    print(f"   Risque: {pred.risque:.4f} → {pred.niveau_risque}")
    print(f"   SHAP: {json.dumps(pred.shap_values)}")
    print(f"   Date: {pred.date_pred}")
    print()

print("=" * 80)
print("VÉRIFICATION SQL REQUÊTE")
print("=" * 80)
print("""
SELECT id_pred, risque, niveau_risque, shap_values, date_pred, id_patient_id
FROM public.patients_prediction
ORDER BY date_pred DESC;
""")
