#!/usr/bin/env python
"""
Script pour vérifier les données stockées dans PostgreSQL après prédiction
Utilise Django ORM au lieu de requêtes SQL brutes pour éviter les problèmes d'encodage
"""

import os
import django
import json
from datetime import datetime

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend_django.settings')
django.setup()

from patients.models import Patient, Prediction
from django.db.models import Count, Avg

def display_patients():
    """Affiche les données des patients"""
    print(f"\n{'='*80}")
    print("📋 DONNÉES DES PATIENTS (patients_patient)")
    print('='*80)

    patients = Patient.objects.all().order_by('-created_at')

    if not patients.exists():
        print("❌ Aucun patient trouvé")
        return

    print(f"✅ {patients.count()} patient(s) trouvé(s)\n")

    # En-têtes
    headers = ["ID", "Nom", "Prénom", "Âge", "Sexe", "Glucose", "IMC", "Tension Sys", "Tension Dia", "Antécédents", "Prédiction"]
    header_line = " | ".join(f"{h:<12}" for h in headers)
    print(header_line)
    print("-" * len(header_line))

    # Données
    for patient in patients:
        row = [
            str(patient.id)[:12],
            str(patient.nom)[:12],
            str(patient.prenom)[:12],
            str(patient.age)[:12],
            str(patient.sexe)[:12],
            f"{patient.glucose:.1f}"[:12] if patient.glucose else "NULL"[:12],
            f"{patient.imc:.1f}"[:12] if patient.imc else "NULL"[:12],
            f"{patient.tension_sys:.0f}"[:12] if patient.tension_sys else "NULL"[:12],
            f"{patient.tension_dia:.0f}"[:12] if patient.tension_dia else "NULL"[:12],
            str(patient.antecedents or "NULL")[:12],
            str(patient.prediction or "NULL")[:12]
        ]
        print(" | ".join(row))

def display_predictions():
    """Affiche les données des prédictions"""
    print(f"\n{'='*80}")
    print("📋 DONNÉES DES PRÉDICTIONS (patients_prediction)")
    print('='*80)

    predictions = Prediction.objects.select_related('id_patient').all().order_by('-date_pred')

    if not predictions.exists():
        print("❌ Aucune prédiction trouvée")
        return

    print(f"✅ {predictions.count()} prédiction(s) trouvée(s)\n")

    # En-têtes
    headers = ["ID Prédiction", "Risque", "Niveau Risque", "SHAP Values", "Date", "ID Patient"]
    header_line = " | ".join(f"{h:<15}" for h in headers)
    print(header_line)
    print("-" * len(header_line))

    # Données
    for pred in predictions:
        shap_str = json.dumps(pred.shap_values)[:50] + "..." if len(json.dumps(pred.shap_values)) > 50 else json.dumps(pred.shap_values)
        row = [
            str(pred.id_pred)[:15],
            f"{pred.risque:.4f}"[:15],
            str(pred.niveau_risque)[:15],
            shap_str[:15],
            pred.date_pred.strftime('%Y-%m-%d %H:%M')[:15] if pred.date_pred else "NULL"[:15],
            str(pred.id_patient_id)[:15]
        ]
        print(" | ".join(row))

def display_statistics():
    """Affiche les statistiques générales"""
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
            count=Count('id_pred')
        ).order_by('-count')

        print("\n📈 Distribution par niveau de risque:")
        for item in risk_distribution:
            print(f"  - {item['niveau_risque']}: {item['count']} prédiction(s)")

        # Risque moyen
        avg_risk = Prediction.objects.aggregate(Avg('risque'))['risque__avg']
        avg_confidence = Prediction.objects.aggregate(Avg('confiance'))['confiance__avg']

        print(f"\n🎯 Risque moyen: {avg_risk:.2%}" if avg_risk else "\n🎯 Risque moyen: N/A")
        print(f"🎯 Confiance moyenne: {avg_confidence:.2%}" if avg_confidence else "🎯 Confiance moyenne: N/A")

        # Dernière prédiction
        latest_pred = Prediction.objects.select_related('id_patient').order_by('-date_pred').first()
        if latest_pred:
            print(f"\n🕒 Dernière prédiction: {latest_pred.date_pred.strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"   Patient: {latest_pred.id_patient.prenom} {latest_pred.id_patient.nom}")
            print(f"   Risque: {latest_pred.risque:.2%} ({latest_pred.niveau_risque})")

def main():
    print("🔍 VÉRIFICATION DES DONNÉES STOCKÉES DANS POSTGRESQL APRÈS PRÉDICTION")
    print("📅 Date:", datetime.now().strftime('%Y-%m-%d %H:%M:%S'))
    print("🔧 Méthode: Django ORM (évite les problèmes d'encodage SQL brut)")

    try:
        display_patients()
        display_predictions()
        display_statistics()

        print(f"\n{'='*80}")
        print("✅ VÉRIFICATION TERMINÉE AVEC SUCCÈS")
        print('='*80)

    except Exception as e:
        print(f"\n❌ Erreur lors de l'exécution: {e}")
        print("💡 Vérifiez que PostgreSQL est démarré et accessible")

if __name__ == "__main__":
    main()
