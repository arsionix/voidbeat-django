from django.db import models
from django.contrib.auth.models import User


class Track(models.Model):
    CATEGORY_CHOICES = [
        ('flow', 'Flow'),
        ('deep', 'Deep'),
        ('reset', 'Reset'),
    ]

    title = models.CharField(max_length=255, verbose_name="Название")
    artist = models.CharField(
        max_length=255, default="Unknown", verbose_name="Исполнитель")
    file_path = models.FileField(upload_to='tracks/', verbose_name="Аудиофайл")
    category = models.CharField(
        max_length=10, choices=CATEGORY_CHOICES, default="flow")
    plays_count = models.PositiveIntegerField(
        default=0, verbose_name="Прослушивания")
    duration = models.PositiveIntegerField(
        default=0, verbose_name="Длительность")
    is_approved = models.BooleanField(default=False, verbose_name="Одобрен")
    uploaded_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="uploaded_tracks",
        verbose_name="Загрузил"
    )

    def __str__(self):
        return f"{self.title} - {self.artist}"


class Playlist(models.Model):
    name = models.CharField(max_length=100, verbose_name="Название плейлиста")
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="playlists",
        verbose_name="Владелец"
    )
    tracks = models.ManyToManyField(
        Track,
        related_name="playlists",
        blank=True,
        verbose_name="Треки"
    )
    created_at = models.DateTimeField(
        auto_now_add=True, verbose_name="Дата создания")

    def __str__(self):
        return f"{self.name} ({self.user.username})"


class Rating(models.Model):
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="track_ratings"
    )
    track = models.ForeignKey(
        Track,
        on_delete=models.CASCADE,
        related_name="ratings"
    )
    value = models.SmallIntegerField(choices=[(1, 'Like'), (-1, 'Dislike')])

    class Meta:
        unique_together = ('user', 'track')

    def __str__(self):
        return f"{self.user.username} - {self.track.title}: {self.get_value_display()}"
