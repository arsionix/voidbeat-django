import json

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.core.paginator import Paginator
from django.db.models import Q, Count, Case, When, IntegerField, Value
from django.contrib.auth.decorators import login_required
from music.models import Track, Rating, Playlist
from users.models import ListeningHistory


@require_http_methods(["GET"])
def popular_tracks(request):
    limit = int(request.GET.get('limit', 5))
    tracks = Track.objects.filter(is_approved=True).annotate(
        likes_count=Count('ratings', filter=Q(ratings__value=1)),
        dislikes_count=Count('ratings', filter=Q(ratings__value=-1)),
    ).order_by('-likes_count', 'dislikes_count')[:limit]
    data = [{'id': t.id, 'title': t.title, 'artist': t.artist,
             'file_url': t.file_path.url, 'likes_count': t.likes_count} for t in tracks]
    return JsonResponse(data, safe=False)


@require_http_methods(["GET"])
def frequent_tracks(request):
    limit = int(request.GET.get('limit', 5))
    tracks = Track.objects.filter(
        is_approved=True).order_by('-plays_count')[:limit]
    data = [{'id': t.id, 'title': t.title, 'artist': t.artist,
             'file_url': t.file_path.url} for t in tracks]
    return JsonResponse(data, safe=False)


@require_http_methods(["GET"])
@login_required
def listening_history(request):
    limit = int(request.GET.get('limit', 5))
    raw_history = ListeningHistory.objects.filter(
        user=request.user).order_by('-listened_at')[:limit*3]
    unique_tracks = []
    last_track_id = None
    for entry in raw_history:
        if entry.track.id != last_track_id:
            unique_tracks.append(entry.track)
            last_track_id = entry.track.id
            if len(unique_tracks) >= limit:
                break
    data = []
    for track in unique_tracks:
        data.append({
            'id': track.id,
            'title': track.title,
            'artist': track.artist,
            'file_url': track.file_path.url,
        })
    return JsonResponse(data, safe=False)


@require_http_methods(["GET"])
def api_tracks(request):
    search_query = request.GET.get('q', '')
    mode_filter = request.GET.get('mode')
    page = int(request.GET.get('page', 1))
    per_page = int(request.GET.get('per_page', 20))

    if page < 1:
        page = 1
    if per_page < 1 or per_page > 100:
        per_page = 20

    tracks_qs = Track.objects.filter(is_approved=True)

    if search_query:
        tracks_qs = tracks_qs.filter(
            Q(title__icontains=search_query) |
            Q(artist__icontains=search_query)
        )

    if mode_filter and mode_filter in ['flow', 'deep', 'reset']:
        tracks_qs = tracks_qs.filter(category=mode_filter)

    total = tracks_qs.count()

    paginator = Paginator(tracks_qs, per_page)
    tracks_page = paginator.get_page(page)

    track_ids = [track.id for track in tracks_page]

    ratings = Rating.objects.filter(track_id__in=track_ids)

    likes_count = {}
    dislikes_count = {}
    user_rating = {}

    for rating in ratings:
        if rating.value == 1:
            likes_count[rating.track_id] = likes_count.get(
                rating.track_id, 0) + 1
        elif rating.value == -1:
            dislikes_count[rating.track_id] = dislikes_count.get(
                rating.track_id, 0) + 1

        if request.user.is_authenticated and rating.user_id == request.user.id:
            user_rating[rating.track_id] = rating.value

    result_tracks = []
    for track in tracks_page:
        track_id = track.id
        result_tracks.append({
            'id': track_id,
            'title': track.title,
            'artist': track.artist,
            'file_url': track.file_path.url,
            'duration': track.duration,
            'likes': likes_count.get(track_id, 0),
            'dislikes': dislikes_count.get(track_id, 0),
            'plays_count': track.plays_count,
            'user_liked': user_rating.get(track_id) == 1 if request.user.is_authenticated else False,
            'user_disliked': user_rating.get(track_id) == -1 if request.user.is_authenticated else False,
        })

    def track_priority(t):
        if t['user_liked']:
            return 0
        elif t['user_disliked']:
            return 2
        else:
            return 1

    result_tracks.sort(key=lambda x: (track_priority(x), -x['likes']))

    total_pages = paginator.num_pages
    current_page = tracks_page.number

    return JsonResponse({
        'tracks': result_tracks,
        'total': total,
        'page': current_page,
        'per_page': per_page,
        'total_pages': total_pages,
    })


@require_http_methods(["GET"])
def api_track_detail(request, track_id):
    try:
        track = Track.objects.get(id=track_id, is_approved=True)
    except Track.DoesNotExist:
        return JsonResponse({'error': 'Track not found'}, status=404)

    likes_count = Rating.objects.filter(track=track, value=1).count()
    dislikes_count = Rating.objects.filter(track=track, value=-1).count()
    user_liked = False
    user_disliked = False
    if request.user.is_authenticated:
        user_rating = Rating.objects.filter(
            user=request.user, track=track).first()
        if user_rating:
            user_liked = (user_rating.value == 1)
            user_disliked = (user_rating.value == -1)

    return JsonResponse({
        'id': track.id,
        'title': track.title,
        'artist': track.artist,
        'file_url': track.file_path.url,
        'likes': likes_count,
        'dislikes': dislikes_count,
        'user_liked': user_liked,
        'user_disliked': user_disliked,
    })


@require_http_methods(["POST"])
@login_required
@csrf_exempt
def api_rate(request):
    try:
        data = json.loads(request.body)
        track_id = data.get('track_id')
        value = data.get('value', 0)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)

    if value not in (1, -1, 0):
        return JsonResponse({'error': 'value must be 1, -1 or 0'}, status=400)

    try:
        track = Track.objects.get(id=track_id)
    except Track.DoesNotExist:
        return JsonResponse({'error': 'Track not found'}, status=404)

    rating, created = Rating.objects.get_or_create(
        user=request.user,
        track=track,
        defaults={'value': value}
    )

    if value == 0:
        rating.delete()
    else:
        rating.value = value
        rating.save()

    return JsonResponse({'ok': True})


@require_http_methods(["GET", "POST"])
@login_required
@csrf_exempt
def api_playlists(request):
    if request.method == 'GET':
        playlists = Playlist.objects.filter(user=request.user)
        data = [{'id': p.id, 'name': p.name} for p in playlists]
        return JsonResponse(data, safe=False)
    elif request.method == 'POST':
        data = json.loads(request.body)
        name = data.get('name')
        if not name:
            return JsonResponse({'error': 'Name required'}, status=400)
        playlist = Playlist.objects.create(user=request.user, name=name)
        return JsonResponse({'id': playlist.id, 'name': playlist.name})


@require_http_methods(["GET", "POST"])
@login_required
@csrf_exempt
def api_playlist_tracks_detail(request, playlist_id):
    try:
        playlist = Playlist.objects.get(id=playlist_id, user=request.user)
    except Playlist.DoesNotExist:
        return JsonResponse({'error': 'Playlist not found'}, status=404)

    if request.method == 'GET':
        tracks = playlist.tracks.all()
        data = []
        for t in tracks:
            data.append({
                'id': t.id,
                'title': t.title,
                'artist': t.artist,
                'file_url': t.file_path.url,
                'plays_count': t.plays_count,
            })
        return JsonResponse(data, safe=False)
    elif request.method == 'POST':
        data = json.loads(request.body)
        track_id = data.get('track_id')
        try:
            track = Track.objects.get(id=track_id)
            playlist.tracks.add(track)
            return JsonResponse({'ok': True})
        except Track.DoesNotExist:
            return JsonResponse({'error': 'Track not found'}, status=404)


@require_http_methods(["DELETE"])
@login_required
@csrf_exempt
def api_delete_playlist(request, playlist_id):
    playlist = Playlist.objects.get(id=playlist_id, user=request.user)
    playlist.delete()
    return JsonResponse({'ok': True})


@require_http_methods(["DELETE"])
@login_required
@csrf_exempt
def api_remove_track_from_playlist(request, playlist_id, track_id):
    playlist = Playlist.objects.get(id=playlist_id, user=request.user)
    track = Track.objects.get(id=track_id)
    playlist.tracks.remove(track)
    return JsonResponse({'ok': True})


@require_http_methods(["POST"])
@login_required
@csrf_exempt
def increment_plays(request, track_id):
    try:
        track = Track.objects.get(id=track_id)
        track.plays_count += 1
        ListeningHistory.objects.create(user=request.user, track=track)
        track.save()
        return JsonResponse({'ok': True, 'plays_count': track.plays_count})
    except Track.DoesNotExist:
        return JsonResponse({'error': 'Track not found'}, status=404)
