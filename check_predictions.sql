-- Script SQL pour vérifier les données de prédictions
-- À exécuter dans PostgreSQL

-- 1. Afficher toutes les prédictions
SELECT 
    id_pred,
    risque,
    niveau_risque,
    shap_values,
    date_pred,
    id_patient_id
FROM public.patients_prediction
ORDER BY date_pred DESC;

-- 2. Statistiques des prédictions
SELECT 
    COUNT(*) as total_predictions,
    ROUND(AVG(risque)::numeric, 4) as avg_risk,
    ROUND(AVG(confiance)::numeric, 4) as avg_confidence,
    MIN(date_pred) as first_prediction,
    MAX(date_pred) as last_prediction
FROM public.patients_prediction;

-- 3. Distribution par niveau de risque
SELECT 
    niveau_risque,
    COUNT(*) as count,
    ROUND(AVG(risque)::numeric, 4) as avg_risk
FROM public.patients_prediction
GROUP BY niveau_risque
ORDER BY avg_risk DESC;

-- 4. Prédictions par patient
SELECT 
    pp.id_patient_id,
    pp.patient_nom,
    pp.patient_prenom,
    COUNT(*) as prediction_count,
    ROUND(AVG(pp.risque)::numeric, 4) as avg_risk,
    MAX(pp.date_pred) as last_prediction
FROM (
    SELECT 
        p.id_pred,
        p.id_patient_id,
        pat.nom as patient_nom,
        pat.prenom as patient_prenom,
        p.risque,
        p.date_pred
    FROM public.patients_prediction p
    JOIN public.patients_patient pat ON p.id_patient_id = pat.id
) pp
GROUP BY pp.id_patient_id, pp.patient_nom, pp.patient_prenom
ORDER BY prediction_count DESC;

-- 5. Vérifier la structure de la table
\d public.patients_prediction;

-- 6. Afficher les dernières prédictions avec détails patient
SELECT 
    p.id_pred,
    pat.nom || ' ' || pat.prenom as patient_name,
    p.risque,
    p.niveau_risque,
    p.confiance,
    p.date_pred,
    p.shap_values,
    pat.age,
    pat.glucose,
    pat.imc,
    pat.tension_sys,
    pat.tension_dia
FROM public.patients_prediction p
JOIN public.patients_patient pat ON p.id_patient_id = pat.id
ORDER BY p.date_pred DESC
LIMIT 10;
