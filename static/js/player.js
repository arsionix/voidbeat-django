const player = document.getElementById('player');
let playlistQueue = null;
let queueIndex = 0;

function playTrack(track) {
    playlistQueue = null;
    player.src = track.file_url;
    player.play();
    document.getElementById('current-track').innerText = track.title;
    fetch(`/api/tracks/${track.id}/play`, { method: 'POST' });
}

function playPlaylist(playlistId) {
    fetch(`/api/playlists/${playlistId}/tracks`)
        .then(r => r.json())
        .then(tracks => {
            if (!tracks.length) {
                alert('В плейлисте нет треков');
                return;
            }
            playlistQueue = tracks;
            queueIndex = 0;
            playNextInQueue();
        });
}

function playNextInQueue() {
    if (!playlistQueue || queueIndex >= playlistQueue.length) {
        playlistQueue = null;
        return;
    }
    const track = playlistQueue[queueIndex];
    playTrack(track);
    queueIndex++;
}

player.onended = () => {
    if (playlistQueue && queueIndex < playlistQueue.length) {
        playNextInQueue();
    } else if (typeof window.autoplayNext === 'function') {
        window.autoplayNext();
    }
};