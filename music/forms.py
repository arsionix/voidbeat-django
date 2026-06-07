from django import forms
from .models import Track


class UploadTrackForm(forms.ModelForm):
    class Meta:
        model = Track
        fields = ['title', 'artist', 'category']
        labels = {
            'title': 'Название',
            'artist': 'Исполнитель',
            'category': 'Режим',
        }
        widgets = {
            'category': forms.Select(attrs={'class': 'form-select'}),
        }

    audio_file = forms.FileField(
        label="Аудиофайл", help_text="MP3 (макс. 20MB)")

    def clean_audio_file(self):
        file = self.cleaned_data['audio_file']
        if not file.name.endswith('.mp3'):
            raise forms.ValidationError('Только MP3 файлы')
        if file.size > 20 * 1024 * 1024:
            raise forms.ValidationError('Файл не более 20MB')
        return file
