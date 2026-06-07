from django.contrib import admin
from .models import Track, Playlist, Rating


@admin.register(Track)
class TrackAdmin(admin.ModelAdmin):
    list_display = ('title', 'artist', 'category',
                    'is_approved', 'plays_count')
    list_filter = ('is_approved', 'category')
    search_fields = ('title', 'artist')
    list_editable = ('is_approved',)


admin.site.register(Playlist)
admin.site.register(Rating)
