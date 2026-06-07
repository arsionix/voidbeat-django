import os
import uuid
from mutagen.mp3 import MP3

from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required
from django.conf import settings
from .forms import UploadTrackForm
from .models import Track


@login_required
def upload_track(request):
    if request.method == 'POST':
        form = UploadTrackForm(request.POST, request.FILES)
        if form.is_valid():
            uploaded_file = form.cleaned_data['audio_file']
            track = Track(
                title=form.cleaned_data['title'],
                artist=form.cleaned_data['artist'],
                category=form.cleaned_data['category'],
                plays_count=0,
                is_approved=False,
                uploaded_by=request.user,
            )
            track.file_path.save(uploaded_file.name, uploaded_file)
            audio = MP3(track.file_path.path)
            track.duration = int(audio.info.length)
            track.save()
            return redirect('home')
    else:
        form = UploadTrackForm()
    return render(request, 'upload.html', {'form': form, 'active_page': 'upload'})


def playlists(request):
    return render(request, 'playlists.html')
