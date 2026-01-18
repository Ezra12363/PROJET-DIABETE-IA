#!/usr/bin/env python
import os
import django
import json

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend_django.settings')
django.setup()

from patients.models import Prediction, Patient

print("=" * 80)
print("VÉRIFICATION DES PRÉDICTIONS ENREGISTRÉES")
print("=" * 80)

predictions = Prediction.objects.all().order_by('-date_pred')

if predictions.exists():
    print(f"\n✅ {predictions.count()} prédiction(s) trouvée(s):\n")
    
    for pred in predictions:
        print(f"📊 Prédiction ID: {pred.id_pred}")
        print(f"   Patient: {pred.id_patient.prenom} {pred.id_patient.nom} (ID: {pred.id_patient.id})")
        print(f"   Risque: {pred.risque:.4f}")
        print(f"   Niveau Risque: {pred.niveau_risque}")
        print(f"   Confiance: {pred.confiance:.4f}")
        print(f"   Date: {pred.date_pred}")
        print(f"   SHAP Values: {json.dumps(pred.shap_values, indent=2)[:100]}...")
        print("-" * 80)
else:
    print("\n❌ Aucune prédiction trouvée dans la base de données.")
    print("\nVérifiez que:")
    print("1. Vous avez créé une prédiction via l'interface web")
    print("2. Le serveur Django et FastAPI sont en cours d'exécution")
    print("3. La connexion à PostgreSQL est correcte")

print("\n" + "=" * 80)
