function loadTopTracks() {
    fetch('/api/tracks/popular/')
        .then(r => r.json())
        .then(tracks => renderBlocks(tracks, '#top-tracks-list'));
}

function loadFrequentTracks() {
    fetch('/api/tracks/frequent/')
        .then(r => r.json())
        .then(tracks => renderBlocks(tracks, '#frequent-tracks-list'));
}

function renderBlocks(tracks, containerId) {
    const container = document.querySelector(containerId);
    if (!tracks.length) { container.innerHTML = '<p>Нет треков</p>'; return; }
    container.innerHTML = tracks.map(t => `
        <div style="border:1px solid #555; margin:8px; padding:8px; border-radius:5px;">
            <strong>${escapeHtml(t.title)} - ${escapeHtml(t.artist)}</strong>
            <button class="btn btn-sm btn-primary play-block-track" data-id="${t.id}" data-url="${t.file_url}" data-title="${t.title}">▶</button>
        </div>
    `).join('');
    document.querySelectorAll('.play-block-track').forEach(btn => {
        btn.addEventListener('click', () => {
            if (typeof playTrack === 'function') {
                playTrack({ id: btn.dataset.id, file_url: btn.dataset.url, title: btn.dataset.title });
            }
        });
    });
}

function loadMyPlaylists() {
    fetch('/api/playlists')
        .then(r => r.json())
        .then(playlists => {
            const container = document.getElementById('my-playlists-list');
            if (!playlists.length) { container.innerHTML = '<p>Нет плейлистов. <a href="/playlists">Создайте первый</a></p>'; return; }
            container.innerHTML = playlists.map(p => `
                <button class="btn btn-outline-info m-1 play-playlist-block" data-id="${p.id}">${escapeHtml(p.name)}</button>
            `).join('');
            document.querySelectorAll('.play-playlist-block').forEach(btn => {
                btn.addEventListener('click', () => {
                    if (typeof playPlaylist === 'function') playPlaylist(btn.dataset.id);
                    else alert('Функция playPlaylist не определена. Добавьте её в main.js');
                });
            });
        });
}

function loadListeningHistory() {
    fetch('/api/history/')
        .then(r => r.json())
        .then(tracks => renderBlocks(tracks, '#history-list'));
}

function escapeHtml(str) { return str.replace(/[&<>]/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[m])); }

document.addEventListener('DOMContentLoaded', () => {
    loadTopTracks();
    loadFrequentTracks();
    loadMyPlaylists();
    loadListeningHistory();
});