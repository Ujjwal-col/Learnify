# homepage/urls.py (Update)

from django.urls import path
from . import views

urlpatterns = [
    # New root path:
    path('', views.home_view, name='home'), # <--- ADD THIS LINE
    # API Endpoints
    path('signup/', views.signup_view, name='signup'),
    path('login/', views.login_view, name='login'),
]