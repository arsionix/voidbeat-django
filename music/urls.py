from django.urls import path
from . import views

urlpatterns = [
    path('upload/', views.upload_track, name='upload_track'),
    path('playlists/', views.playlists, name='playlists'),
]
