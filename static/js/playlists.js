function createAddToPlaylistButton(track) {
    const btn = document.createElement('button');
    btn.textContent = ' 📁 Добавить в плейлист';
    
    btn.onclick = function() {
        fetch('/api/playlists', { credentials: 'same-origin' })
            .then(response => {
                if (response.status === 403) {
                    alert('Нужно войти, чтобы добавлять в плейлисты');
                    return null;
                }
                return response.json();
            })
            .then(playlists => {
                if (!playlists) return;
                if (playlists.length === 0) {
                    alert('У вас нет плейлистов. Создайте сначала на странице /playlists');
                    return;
                }
                
                let message = 'Выберите плейлист:\n';
                for (let i = 0; i < playlists.length; i++) {
                    message += (i + 1) + '. ' + playlists[i].name + '\n';
                }
                const choice = prompt(message);
                const index = parseInt(choice) - 1;
                
                if (index >= 0 && index < playlists.length) {
                    const playlist = playlists[index];
                    fetch(`/api/playlists/${playlist.id}/tracks`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        credentials: 'same-origin',
                        body: JSON.stringify({ track_id: track.id })
                    })
                    .then(response => {
                        if (response.ok) {
                            alert('Трек добавлен в плейлист!');
                        } else if (response.status === 403) {
                            alert('Нужно войти');
                        } else {
                            alert('Ошибка сервера');
                        }
                    })
                    .catch(error => console.error('Fetch error:', error));
                }
            })
            .catch(error => console.error('Fetch error:', error));
    };
    
    return btn;
}

function createRemoveFromPlaylistButton(track) {
    const btn = document.createElement('button');
    btn.textContent = ' ❌ Удалить из плейлиста';
    
    btn.onclick = function() {
        fetch('/api/playlists', { credentials: 'same-origin' })
            .then(response => {
                if (response.status === 403) {
                    alert('Нужно войти, чтобы удалять из плейлистов');
                    return null;
                }
                return response.json();
            })
            .then(playlists => {
                if (!playlists) return;
                if (playlists.length === 0) {
                    alert('У вас нет плейлистов');
                    return;
                }
                
                let message = 'Из какого плейлиста удалить?\n';
                for (let i = 0; i < playlists.length; i++) {
                    message += (i + 1) + '. ' + playlists[i].name + '\n';
                }
                const choice = prompt(message);
                const index = parseInt(choice) - 1;
                
                if (index >= 0 && index < playlists.length) {
                    const playlist = playlists[index];
                    fetch(`/api/playlists/${playlist.id}/tracks/${track.id}`, {
                        method: 'DELETE',
                        headers: { 'Content-Type': 'application/json' },
                        credentials: 'same-origin'
                    })
                    .then(response => {
                        if (response.ok) {
                            alert('Трек удалён из плейлиста!');
                        } else if (response.status === 403) {
                            alert('Нужно войти');
                        } else {
                            alert('Ошибка сервера');
                        }
                    })
                    .catch(error => console.error('Fetch error:', error));
                }
            })
            .catch(error => console.error('Fetch error:', error));
    };
    
    return btn;
}