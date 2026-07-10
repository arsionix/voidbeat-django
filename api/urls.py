from django.urls import path
from . import views

urlpatterns = [
    path('tracks', views.api_tracks, name='api_tracks'),
    path('tracks/<int:track_id>/', views.api_track_detail),
    path('tracks/<int:track_id>/play', views.increment_plays),
    path('tracks/popular/', views.popular_tracks),
    path('tracks/frequent/', views.frequent_tracks),
    path('rate', views.api_rate, name='api_rate'),
    path('playlists', views.api_playlists),
    path('playlists/<int:playlist_id>/tracks',
         views.api_playlist_tracks_detail),
    path('playlists/<int:playlist_id>', views.api_delete_playlist),
    path('playlists/<int:playlist_id>/tracks/<int:track_id>',
         views.api_remove_track_from_playlist),
    path('history/', views.listening_history, name='listening_history'),
]
