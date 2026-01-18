"""
Commande Django pour afficher les prédictions sauvegardées
Usage: python manage.py show_predictions
"""

from django.core.management.base import BaseCommand
from django.db.models import Count, Avg
from patients.models import Prediction, Patient
from datetime import timedelta
from django.utils import timezone


class Command(BaseCommand):
    help = 'Affiche les prédictions sauvegardées dans PostgreSQL'

    def add_arguments(self, parser):
        parser.add_argument(
            '--recent',
            type=int,
            default=10,
            help='Nombre de prédictions récentes à afficher (défaut: 10)'
        )
        parser.add_argument(
            '--stats',
            action='store_true',
            help='Affiche les statistiques globales'
        )
        parser.add_argument(
            '--patient',
            type=str,
            help='Affiche les prédictions pour un patient spécifique'
        )

    def handle(self, *args, **options):
        recent_count = options['recent']
        show_stats = options['stats']
        patient_search = options['patient']

        self.stdout.write(self.style.SUCCESS('\n' + '='*80))
        self.stdout.write(self.style.SUCCESS('DONNÉES DES PRÉDICTIONS - PostgreSQL'))
        self.stdout.write(self.style.SUCCESS('='*80 + '\n'))

        # Afficher les statistiques globales si demandé
        if show_stats:
            self.display_stats()
            self.stdout.write('\n')

        # Afficher les prédictions pour un patient spécifique
        if patient_search:
            self.display_patient_predictions(patient_search)
        else:
            # Afficher les dernières prédictions
            self.display_recent_predictions(recent_count)

        self.stdout.write(self.style.SUCCESS('='*80 + '\n'))

    def display_stats(self):
        """Affiche les statistiques globales"""
        self.stdout.write(self.style.HTTP_INFO('📊 STATISTIQUES GLOBALES'))
        self.stdout.write('-' * 80)

        total_predictions = Prediction.objects.count()
        total_patients = Patient.objects.count()

        # Compter par niveau de risque
        risk_levels = Prediction.objects.values('niveau_risque').annotate(count=Count('id_pred'))
        
        # Risque moyen
        avg_risk = Prediction.objects.aggregate(Avg('risque'))['risque__avg']
        avg_confidence = Prediction.objects.aggregate(Avg('confiance'))['confiance__avg']

        self.stdout.write(f"Total des prédictions: {total_predictions}")
        self.stdout.write(f"Total des patients: {total_patients}")
        self.stdout.write(f"Risque moyen: {avg_risk:.2%}" if avg_risk else "Risque moyen: N/A")
        self.stdout.write(f"Confiance moyenne: {avg_confidence:.2%}" if avg_confidence else "Confiance moyenne: N/A")

        self.stdout.write(f"\n🎯 Distribution par niveau de risque:")
        for item in risk_levels:
            self.stdout.write(f"  - {item['niveau_risque']}: {item['count']} prédictions")

    def display_recent_predictions(self, limit):
        """Affiche les dernières prédictions"""
        predictions = Prediction.objects.select_related('id_patient').order_by('-date_pred')[:limit]

        if not predictions.exists():
            self.stdout.write(self.style.WARNING('⚠️  Aucune prédiction trouvée'))
            return

        self.stdout.write(self.style.HTTP_INFO(f'📋 DERNIÈRES {limit} PRÉDICTIONS'))
        self.stdout.write('-' * 80)

        for idx, pred in enumerate(predictions, 1):
            self.stdout.write(f"\n{idx}. ID Prédiction: {pred.id_pred}")
            self.stdout.write(f"   Patient: {pred.id_patient.prenom} {pred.id_patient.nom}")
            self.stdout.write(f"   Risque: {pred.risque:.2%}")
            self.stdout.write(f"   Niveau: {pred.niveau_risque}")
            self.stdout.write(f"   Confiance: {pred.confiance:.2%}")
            self.stdout.write(f"   Date: {pred.date_pred.strftime('%Y-%m-%d %H:%M:%S')}")
            self.stdout.write(f"   SHAP Values: {pred.shap_values}")

    def display_patient_predictions(self, patient_search):
        """Affiche les prédictions pour un patient spécifique"""
        # Chercher par nom ou prénom
        patients = Patient.objects.filter(
            nom__icontains=patient_search
        ) | Patient.objects.filter(
            prenom__icontains=patient_search
        )

        if not patients.exists():
            self.stdout.write(self.style.WARNING(f"⚠️  Aucun patient trouvé avec: {patient_search}"))
            return

        for patient in patients:
            predictions = patient.predictions.all().order_by('-date_pred')
            
            self.stdout.write(self.style.HTTP_INFO(f"👤 PATIENT: {patient.prenom} {patient.nom}"))
            self.stdout.write(f"   ID: {patient.id}")
            self.stdout.write(f"   Âge: {patient.age} ans")
            self.stdout.write(f"   Sexe: {patient.sexe}")
            self.stdout.write(f"   Glucose: {patient.glucose} mg/dL")
            self.stdout.write(f"   IMC: {patient.imc} kg/m²")
            self.stdout.write(f"   Tension: {patient.tension_sys}/{patient.tension_dia} mmHg")
            self.stdout.write('-' * 80)

            if predictions.exists():
                self.stdout.write(f"\n📊 {predictions.count()} prédiction(s) trouvée(s):\n")
                for idx, pred in enumerate(predictions, 1):
                    self.stdout.write(f"   {idx}. ID: {pred.id_pred}")
                    self.stdout.write(f"      Risque: {pred.risque:.2%}")
                    self.stdout.write(f"      Niveau: {pred.niveau_risque}")
                    self.stdout.write(f"      Confiance: {pred.confiance:.2%}")
                    self.stdout.write(f"      Date: {pred.date_pred.strftime('%Y-%m-%d %H:%M:%S')}")
                    self.stdout.write(f"      SHAP: {pred.shap_values}\n")
            else:
                self.stdout.write("   Aucune prédiction pour ce patient")
