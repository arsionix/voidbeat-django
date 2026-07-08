from django.shortcuts import render


def home(request):
    if request.user.is_authenticated:
        return render(request, 'home.html')
    else:
        return render(request, 'welcome.html')


def playlists(request):
    return render(request, 'playlists.html')


def upload(request):
    return render(request, 'upload.html')


def search_page(request):
    return render(request, 'search.html')
