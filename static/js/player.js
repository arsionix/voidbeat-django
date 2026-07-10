const player = document.getElementById('player');
const playBtn = document.getElementById('play-btn');
const progressBar = document.getElementById('progress-bar');
const currentTimeDisplay = document.getElementById('current-time');
const durationDisplay = document.getElementById('duration');

let playlistQueue = null;
let queueIndex = 0;

function formatTime(seconds) {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function updateProgress() {
    if (!player.duration) return;
    const percent = (player.currentTime / player.duration) * 100;
    progressBar.value = percent;
    currentTimeDisplay.textContent = formatTime(player.currentTime);
}

function togglePlay() {
    if (player.paused) {
        player.play();
    } else {
        player.pause();
    }
}

player.addEventListener('loadedmetadata', () => {
    durationDisplay.textContent = formatTime(player.duration);
    progressBar.max = 100;
    progressBar.value = 0;
});

player.addEventListener('timeupdate', updateProgress);

player.addEventListener('play', () => {
    playBtn.textContent = '⏸';
});

player.addEventListener('pause', () => {
    playBtn.textContent = '▶';
});

player.addEventListener('ended', () => {
    if (playlistQueue && queueIndex < playlistQueue.length) {
        playNextInQueue();
    } else {
        playBtn.textContent = '▶';
        progressBar.value = 0;
        currentTimeDisplay.textContent = '0:00';
    }
});

progressBar.addEventListener('input', () => {
    if (!player.duration) return;
    const time = (progressBar.value / 100) * player.duration;
    player.currentTime = time;
});

playBtn.addEventListener('click', togglePlay);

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

window.playTrack = playTrack;
window.playPlaylist = playPlaylist;