#!/usr/bin/env python
import subprocess
import time
import requests

print("Starting Django server...")
server_process = subprocess.Popen([
    'python', 'e:\\projet_web\\PROJET-DIABETE-IA\\backend_django\\manage.py',
    'runserver', '8000', '--noreload'
], cwd='e:\\projet_web\\PROJET-DIABETE-IA\\backend_django')

# Wait for server to start
time.sleep(3)

print("Testing main predict endpoint...")
try:
    response = requests.post(
        'http://127.0.0.1:8000/api/patients/predictions/predict/',
        json={
            'nom': 'Test',
            'prenom': 'Patient',
            'glucose': 150,
            'imc': 30,
            'tension_sys': 130,
            'tension_dia': 80,
            'age': 45,
            'sexe': 'M'
        },
        timeout=10
    )
    print(f"Response status: {response.status_code}")
    print(f"Response: {response.json()}")
    print("✅ Main prediction test successful!")
except Exception as e:
    print(f"❌ Error: {str(e)}")

print("Stopping server...")
server_process.terminate()
server_process.wait()