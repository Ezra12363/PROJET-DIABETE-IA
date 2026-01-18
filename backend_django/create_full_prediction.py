#!/usr/bin/env python
import os
import django
import json
import requests
from datetime import datetime

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend_django.settings')
django.setup()

from patients.models import Prediction, Patient

print("=" * 80)
print("CRÉATION DE PRÉDICTIONS COMPLÈTES ET ENREGISTREMENT EN POSTGRESQL")
print("=" * 80)

# 1. Créer un patient
patient_data = {
    'nom': 'Durand',
    'prenom': 'Marie',
    'age': 52,
    'sexe': 'F',
    'glucose': 145.5,
    'imc': 31.2,
    'tension_sys': 140.0,
    'tension_dia': 92.0,
    'antecedents': 'Diabète familial'
}

patient, created = Patient.objects.get_or_create(
    nom=patient_data['nom'],
    prenom=patient_data['prenom'],
    defaults={k: v for k, v in patient_data.items() if k not in ['nom', 'prenom']}
)

action = "créé" if created else "récupéré"
print(f"\n✅ Patient {action}: {patient.prenom} {patient.nom}")
print(f"   ID: {patient.id}")

# 2. Appeler FastAPI pour obtenir une prédiction
print("\n📤 Appel à FastAPI (http://localhost:8001/predict)...")
try:
    response = requests.post(
        'http://localhost:8001/predict',
        json={
            'glucose': patient_data['glucose'],
            'imc': patient_data['imc'],
            'tension_sys': patient_data['tension_sys'],
            'tension_dia': patient_data['tension_dia'],
            'age': patient_data['age'],
            'sexe': patient_data['sexe'],
            'nom': patient_data['nom'],
            'prenom': patient_data['prenom']
        },
        timeout=10
    )
    
    if response.status_code == 200:
        prediction_data = response.json()
        print(f"✅ Réponse FastAPI reçue:")
        print(f"   Risque: {prediction_data['prediction']}")
        print(f"   Niveau: {prediction_data['risk_level']}")
        print(f"   Confiance: {prediction_data['confidence']}")
        
        # 3. Enregistrer la prédiction en BD
        print("\n💾 Enregistrement en PostgreSQL...")
        prediction = Prediction.objects.create(
            id_patient=patient,
            risque=prediction_data['prediction'],
            niveau_risque=prediction_data['risk_level'],
            shap_values=prediction_data['shap_values'],
            confiance=prediction_data['confidence']
        )
        
        print(f"✅ Prédiction enregistrée en BD!")
        print(f"   ID Prédiction: {prediction.id_pred}")
        print(f"   Risque: {prediction.risque}")
        print(f"   Niveau Risque: {prediction.niveau_risque}")
        print(f"   Confiance: {prediction.confiance}")
        print(f"   Date: {prediction.date_pred}")
        print(f"   ID Patient (FK): {prediction.id_patient_id}")
    else:
        print(f"❌ Erreur FastAPI: {response.status_code}")
        print(f"   Réponse: {response.text}")
        
except requests.exceptions.ConnectionError as e:
    print(f"❌ Erreur de connexion à FastAPI: {e}")
    print("   Assurez-vous que FastAPI est lancé sur le port 8001")
except Exception as e:
    print(f"❌ Erreur: {e}")

# 4. Afficher toutes les prédictions enregistrées
print("\n" + "=" * 80)
print("VÉRIFICATION DES PRÉDICTIONS EN POSTGRESQL")
print("=" * 80)

predictions = Prediction.objects.all().order_by('-date_pred')

if predictions.exists():
    print(f"\n✅ {predictions.count()} prédiction(s) enregistrée(s):\n")
    
    for pred in predictions:
        print(f"📊 ID Prédiction: {pred.id_pred}")
        print(f"   Patient: {pred.id_patient.prenom} {pred.id_patient.nom} (ID: {pred.id_patient_id})")
        print(f"   Risque: {pred.risque:.4f}")
        print(f"   Niveau Risque: {pred.niveau_risque}")
        print(f"   Confiance: {pred.confiance:.4f}")
        print(f"   Date: {pred.date_pred}")
        print(f"   SHAP Values: {json.dumps(pred.shap_values, indent=2)[:150]}...")
        print("-" * 80)
else:
    print("\n❌ Aucune prédiction trouvée!")

print("\n" + "=" * 80)
print("REQUÊTE SQL DIRECTE POUR VÉRIFICATION")
print("=" * 80)
print("""
SELECT 
    p.id_pred,
    p.risque,
    p.niveau_risque,
    p.shap_values,
    p.date_pred,
    p.id_patient_id,
    pat.nom,
    pat.prenom
FROM patients_prediction p
LEFT JOIN patients_patient pat ON p.id_patient_id = pat.id
ORDER BY p.date_pred DESC;
""")
