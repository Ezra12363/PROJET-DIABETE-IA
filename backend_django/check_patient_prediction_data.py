#!/usr/bin/env python
"""
Script pour vérifier les données stockées dans PostgreSQL après prédiction
Exécute les requêtes SELECT spécifiées dans le task
"""

import os
import django
import json
from datetime import datetime

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend_django.settings')
django.setup()

from django.db import connection
from patients.models import Patient, Prediction

def execute_query(query, description):
    """Exécute une requête SQL et affiche les résultats"""
    print(f"\n{'='*80}")
    print(f"📋 {description.upper()}")
    print('='*80)

    try:
        with connection.cursor() as cursor:
            cursor.execute(query)
            columns = [col[0] for col in cursor.description]
            rows = cursor.fetchall()

            if not rows:
                print("❌ Aucune donnée trouvée")
                return

            print(f"✅ {len(rows)} résultat(s) trouvé(s)\n")

            # Afficher les en-têtes
            header = " | ".join(f"{col:<15}" for col in columns)
            print(header)
            print("-" * len(header))

            # Afficher les données
            for row in rows:
                formatted_row = []
                for value in row:
                    if isinstance(value, datetime):
                        formatted_value = value.strftime('%Y-%m-%d %H:%M:%S')
                    elif isinstance(value, dict):
                        formatted_value = json.dumps(value, indent=2)[:50] + "..."
                    elif value is None:
                        formatted_value = "NULL"
                    else:
                        formatted_value = str(value)
                    formatted_row.append(f"{formatted_value:<15}"[:15])
                print(" | ".join(formatted_row))

    except Exception as e:
        print(f"❌ Erreur lors de l'exécution de la requête: {e}")

def main():
    print("🔍 VÉRIFICATION DES DONNÉES STOCKÉES DANS POSTGRESQL APRÈS PRÉDICTION")
    print("📅 Date:", datetime.now().strftime('%Y-%m-%d %H:%M:%S'))

    # Requête 1: Données des patients
    query1 = """
    SELECT id, nom, prenom, age, sexe, glucose, imc, tension_sys, tension_dia, antecedents, prediction
    FROM public.patients_patient
    ORDER BY created_at DESC;
    """
    execute_query(query1, "Données des Patients (patients_patient)")

    # Requête 2: Données des prédictions
    query2 = """
    SELECT id_pred, risque, niveau_risque, shap_values, date_pred, id_patient_id
    FROM public.patients_prediction
    ORDER BY date_pred DESC;
    """
    execute_query(query2, "Données des Prédictions (patients_prediction)")

    # Statistiques supplémentaires
    print(f"\n{'='*80}")
    print("📊 STATISTIQUES GÉNÉRALES")
    print('='*80)

    total_patients = Patient.objects.count()
    total_predictions = Prediction.objects.count()

    print(f"Total des patients: {total_patients}")
    print(f"Total des prédictions: {total_predictions}")

    if total_predictions > 0:
        # Distribution par niveau de risque
        risk_distribution = Prediction.objects.values('niveau_risque').annotate(
            count=django.db.models.Count('id_pred')
        ).order_by('-count')

        print("\n📈 Distribution par niveau de risque:")
        for item in risk_distribution:
            print(f"  - {item['niveau_risque']}: {item['count']} prédiction(s)")

        # Risque moyen
        from django.db.models import Avg
        avg_risk = Prediction.objects.aggregate(Avg('risque'))['risque__avg']
        print(f"\n🎯 Risque moyen: {avg_risk:.2%}" if avg_risk else "\n🎯 Risque moyen: N/A")

    print(f"\n{'='*80}")
    print("✅ VÉRIFICATION TERMINÉE")
    print('='*80)

if __name__ == "__main__":
    main()
