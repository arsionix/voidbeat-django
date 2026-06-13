function loadTopTracks() {
    fetch('/api/tracks/popular/')
        .then(r => r.json())
        .then(tracks => renderTrackList(tracks, '#top-tracks-list'));
}

function loadFrequentTracks() {
    fetch('/api/tracks/frequent/')
        .then(r => r.json())
        .then(tracks => renderTrackList(tracks, '#frequent-tracks-list'));
}

function loadListeningHistory() {
    fetch('/api/history/')
        .then(r => r.json())
        .then(tracks => renderTrackList(tracks, '#history-list'));
}

function loadMyPlaylists() {
    fetch('/api/playlists')
        .then(r => r.json())
        .then(playlists => {
            const container = document.getElementById('my-playlists-list');
            if (!playlists.length) {
                container.innerHTML = '<p>Нет плейлистов. <a href="/playlists">Создайте первый</a></p>';
                return;
            }
            container.innerHTML = '';
            playlists.forEach(pl => {
                const card = document.createElement('div');
                card.className = 'card bg-secondary bg-opacity-25 mb-2';
                card.style.padding = '10px';
                card.style.borderRadius = '5px';
                card.innerHTML = `
                    <div class="d-flex justify-content-between align-items-center">
                        <strong>${escapeHtml(pl.name)}</strong>
                        <button class="btn btn-sm btn-primary play-playlist-block" data-id="${pl.id}">Играть</button>
                    </div>
                `;
                container.appendChild(card);
            });
            document.querySelectorAll('.play-playlist-block').forEach(btn => {
                btn.addEventListener('click', () => {
                    if (typeof playPlaylist === 'function') playPlaylist(btn.dataset.id);
                    else alert('Функция playPlaylist не определена');
                });
            });
        });
}

function renderTrackList(tracks, containerId) {
    const container = document.querySelector(containerId);
    if (!tracks.length) {
        container.innerHTML = '<p>Нет треков</p>';
        return;
    }
    container.innerHTML = '';
    tracks.forEach(track => {
        const card = document.createElement('div');
        card.className = 'card bg-secondary bg-opacity-25 mb-2';
        card.style.padding = '10px';
        card.style.borderRadius = '5px';

        const infoDiv = document.createElement('div');
        infoDiv.style.color = 'white';
        infoDiv.innerHTML = `<strong>${escapeHtml(track.title)}</strong> - ${escapeHtml(track.artist)}`;
        card.appendChild(infoDiv);

        const btnContainer = document.createElement('div');
        btnContainer.className = 'd-flex gap-2 mt-2';

        const playBtn = document.createElement('button');
        playBtn.textContent = ' ▶';
        playBtn.className = 'btn btn-sm btn-primary';
        playBtn.onclick = () => {
            if (typeof playTrack === 'function') {
                playTrack({ id: track.id, file_url: track.file_url, title: track.title });
            }
        };
        btnContainer.appendChild(playBtn);

        fetch(`/api/tracks/${track.id}/`)
            .then(r => r.json())
            .then(fullTrack => {
                const likeBtn = createLikeButton(fullTrack);
                const dislikeBtn = createDislikeButton(fullTrack);
                btnContainer.appendChild(likeBtn);
                btnContainer.appendChild(dislikeBtn);
            });

        const addBtn = createAddToPlaylistButton(track);
        addBtn.classList.add('btn', 'btn-sm', 'btn-outline-info');
        btnContainer.appendChild(addBtn);

        card.appendChild(btnContainer);
        container.appendChild(card);
    });
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]));
}

document.addEventListener('DOMContentLoaded', () => {
    loadTopTracks();
    loadFrequentTracks();
    loadListeningHistory();
    loadMyPlaylists();
});