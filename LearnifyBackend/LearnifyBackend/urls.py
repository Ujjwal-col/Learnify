from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    # Include the homepage app's URLs at the root level
    path('', include('homepage.urls')), 
]