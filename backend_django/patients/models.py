from django.db import models
import uuid
from datetime import datetime

class Patient(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    nom = models.CharField(max_length=100)
    prenom = models.CharField(max_length=100)
    age = models.IntegerField()
    sexe = models.CharField(max_length=10, choices=[('M', 'Male'), ('F', 'Female')])
    glucose = models.FloatField()
    imc = models.FloatField()  # Indice de Masse Corporelle
    tension_sys = models.FloatField()  # Tension Systolique
    tension_dia = models.FloatField()  # Tension Diastolique
    antecedents = models.TextField(blank=True, null=True)  # Antécédents médicaux
    prediction = models.IntegerField(null=True, blank=True)  # 0: No diabetes, 1: Diabetes
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.prenom} {self.nom}"

class Prediction(models.Model):
    """
    Étape 8 : Enregistrement en base de données
    Stocke : risque, niveau_risque, shap_values, date_pred, id_patient_id, antecedents
    """
    id_pred = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    id_patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='predictions')
    risque = models.FloatField()  # Probabilité de risque (0.0 - 1.0)
    niveau_risque = models.CharField(
        max_length=50,
        choices=[('Faible', 'Faible'), ('Moyen', 'Moyen'), ('Élevé', 'Élevé')],
        default='Faible'
    )  # Ex: Faible, Moyen, Élevé
    shap_values = models.JSONField()  # Valeurs SHAP pour l'explicabilité
    confiance = models.FloatField(default=0.0)  # Score de confiance du modèle
    antecedents = models.TextField(blank=True, null=True)  # Antécédents médicaux au moment de la prédiction
    date_pred = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-date_pred']

    def __str__(self):
        return f"Prédiction {self.id_patient} - {self.niveau_risque} ({self.date_pred.strftime('%Y-%m-%d %H:%M')})"
