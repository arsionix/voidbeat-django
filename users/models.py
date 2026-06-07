from django.db import models
from django.contrib.auth.models import User
from music.models import Track


class ListeningHistory(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE,
                             related_name="history", verbose_name="Пользователь")
    track = models.ForeignKey(
        Track, on_delete=models.CASCADE, verbose_name="Прослушанный трек")
    listened_at = models.DateTimeField(
        auto_now_add=True, verbose_name="Время прослушивания")

    class Meta:
        ordering = ["-listened_at"]
        verbose_name = "История прослушивания"
        verbose_name = "История прослушиваний"

    def __str__(self):
        return f"{self.user.username} послушал {self.track.title}"
