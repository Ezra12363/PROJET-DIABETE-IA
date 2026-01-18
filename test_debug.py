#!/usr/bin/env python
import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend_django.settings')
sys.path.append('e:\\projet_web\\PROJET-DIABETE-IA\\backend_django')

django.setup()

from patients.views import test_predict
from django.test import RequestFactory

print("Testing test_predict function...")

# Créer une requête de test
factory = RequestFactory()
request = factory.post('/api/patients/test-predict/', {'glucose': 150}, content_type='application/json')

try:
    response = test_predict(request)
    print(f"Response status: {response.status_code}")
    print(f"Response data: {response.data}")
    print("✅ Test successful!")
except Exception as e:
    print(f"❌ Error: {str(e)}")
    import traceback
    traceback.print_exc()