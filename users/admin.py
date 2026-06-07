from django.contrib import admin
from .models import ListeningHistory


@admin.register(ListeningHistory)
class ListeningHistoryAdmin(admin.ModelAdmin):
    list_display = ('user', 'track', 'listened_at')
    list_filter = ('user', 'listened_at')
    search_fields = ('user__username', 'track__title')
