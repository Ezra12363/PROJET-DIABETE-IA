# Guide d'Insertion et de Consultation des Prédictions dans PostgreSQL

## 📊 Vue d'ensemble

Les prédictions sont automatiquement sauvegardées dans PostgreSQL via Django ORM lors de chaque prédiction effectuée. Elles sont stockées dans la table `patients_prediction` avec les colonnes suivantes :

- `id_pred` : UUID unique de la prédiction
- `risque` : Score de risque (0.0 - 1.0)
- `niveau_risque` : Catégorie ('Faible', 'Moyen', 'Élevé')
- `shap_values` : JSON contenant les valeurs SHAP
- `date_pred` : Timestamp de la prédiction
- `id_patient_id` : Clé étrangère vers le patient

## 🔄 Flux d'Insertion

### 1. Via l'API de Prédiction (Recommandé)
Les prédictions sont automatiquement sauvegardées lors d'une requête POST à :
```
POST /api/patients/predictions/predict/
```

**Payload:**
```json
{
  "nom": "Dupont",
  "prenom": "Jean",
  "age": 45,
  "sexe": "M",
  "glucose": 120.5,
  "imc": 25.3,
  "tension_sys": 130,
  "tension_dia": 85,
  "antecedents": "Diabète familial"
}
```

**Réponse:**
```json
{
  "id_pred": "uuid-here",
  "id_patient": "patient-uuid",
  "patient_nom": "Dupont",
  "patient_prenom": "Jean",
  "risque": 0.35,
  "niveau_risque": "Moyen",
  "shap_values": {...},
  "confiance": 0.92,
  "date_pred": "2025-12-21T20:30:00Z"
}
```

## 📋 Consultation des Données

### 1. Via la Commande Django Management

```bash
# Afficher les 10 dernières prédictions
python manage.py show_predictions

# Afficher les 20 dernières prédictions
python manage.py show_predictions --recent 20

# Afficher les statistiques globales
python manage.py show_predictions --stats

# Afficher les prédictions pour un patient
python manage.py show_predictions --patient "Dupont"
```

**Résultat:**
```
================================================================================
DONNÉES DES PRÉDICTIONS - PostgreSQL
================================================================================

📊 STATISTIQUES GLOBALES
--------------------------------------------------------------------------------
Total des prédictions: 5
Total des patients: 4
Risque moyen: 42.34%
Confiance moyenne: 87.65%

🎯 Distribution par niveau de risque:
  - Moyen: 2 prédictions
  - Faible: 3 prédictions
  - Élevé: 0 prédictions

📋 DERNIÈRES 10 PRÉDICTIONS
...
```

### 2. Via l'API REST

**Récupérer toutes les prédictions:**
```
GET /api/predictions/
```

**Exporter les prédictions (JSON):**
```
GET /api/predictions/export/?format=json&limit=50
```

**Exporter les prédictions (CSV):**
```
GET /api/predictions/export/?format=csv&limit=50
```

**Exporter les prédictions d'un patient:**
```
GET /api/predictions/export/?format=csv&patient_id=<patient-uuid>
```

### 3. Via SQL Direct (PostgreSQL)

**Fichier:** `check_predictions.sql`

```bash
# Connexion à PostgreSQL
psql -U postgres -d diabetes_db -f check_predictions.sql
```

**Requête simple:**
```sql
SELECT 
    id_pred,
    risque,
    niveau_risque,
    shap_values,
    date_pred,
    id_patient_id
FROM public.patients_prediction
ORDER BY date_pred DESC;
```

## 🛠️ Structure de Stockage

### Table PostgreSQL

```sql
CREATE TABLE patients_prediction (
    id_pred UUID PRIMARY KEY,
    id_patient_id UUID NOT NULL REFERENCES patients_patient(id),
    risque FLOAT NOT NULL,  -- 0.0 à 1.0
    niveau_risque VARCHAR(50) NOT NULL,  -- 'Faible', 'Moyen', 'Élevé'
    shap_values JSONB NOT NULL,  -- {"glucose": -0.05, "imc": 0.02, ...}
    confiance FLOAT NOT NULL DEFAULT 0.0,  -- 0.0 à 1.0
    date_pred TIMESTAMP NOT NULL AUTO_GENERATED
);
```

### Modèle Django

```python
class Prediction(models.Model):
    id_pred = models.UUIDField(primary_key=True, default=uuid.uuid4)
    id_patient = models.ForeignKey(Patient, on_delete=models.CASCADE)
    risque = models.FloatField()
    niveau_risque = models.CharField(max_length=50, choices=[...])
    shap_values = models.JSONField()
    confiance = models.FloatField(default=0.0)
    date_pred = models.DateTimeField(auto_now_add=True)
```

## 📈 Statistiques Disponibles

### Via API `/api/stats/`
```json
{
  "totalPatients": 4,
  "totalPredictions": 5,
  "highRiskCases": 0,
  "mediumRiskCases": 2,
  "lowRiskCases": 3,
  "averageRisk": 0.4234
}
```

## ✅ Vérification de l'Insertion

### Checklist
- [x] Modèle Prediction créé dans `patients/models.py`
- [x] Migrations créées et appliquées
- [x] Sérialiseur PredictionSerializer défini
- [x] ViewSet PredictionViewSet configuré
- [x] Endpoint `/api/predictions/` disponible
- [x] Sauvegarde automatique lors de prédiction
- [x] Commande `show_predictions` disponible
- [x] Export JSON/CSV disponible

## 🐛 Troubleshooting

### Problème: "Table not found"
```bash
python manage.py migrate
```

### Problème: Pas de données après prédiction
1. Vérifier que la prédiction a retourné un status 201
2. Vérifier les logs Django
3. Vérifier la connexion PostgreSQL

### Problème: SHAP values vides
Vérifier que le microservice FastAPI retourne correctement les valeurs SHAP

## 📞 Support

Pour plus d'informations:
- Frontend: `frontend/src/components/PredictionsTable.jsx`
- Backend: `backend_django/patients/`
- API Docs: `http://localhost:8000/api/`
