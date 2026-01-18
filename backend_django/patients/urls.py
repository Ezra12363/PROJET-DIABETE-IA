from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'predictions', views.PredictionViewSet)
router.register(r'', views.PatientViewSet)

urlpatterns = [
    path('stats/', views.stats_view, name='stats'),
    path('recent-activities/', views.recent_activities_view, name='recent-activities'),
    path('test-predict/', views.test_predict, name='test-predict'),
    path('predictions/export/', views.predictions_export, name='predictions-export'),
    path('', include(router.urls)),
]