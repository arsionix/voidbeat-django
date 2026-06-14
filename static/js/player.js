const player = document.getElementById('player');
let playlistQueue = null;
let queueIndex = 0;

function _playTrackInternal(track) {
    player.src = track.file_url;
    player.play();
    document.getElementById('current-track').innerText = track.title;
    fetch(`/api/tracks/${track.id}/play`, { method: 'POST' });
}

function playTrack(track) {
    playlistQueue = null;
    _playTrackInternal(track);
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
    _playTrackInternal(track);
    queueIndex++;
}

player.onended = () => {
    if (playlistQueue && queueIndex < playlistQueue.length) {
        playNextInQueue();
    }
};