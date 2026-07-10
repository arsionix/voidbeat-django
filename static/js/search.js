let currentPage = 1;
let totalPages = 1;
let currentQuery = '';

function getQuery() {
    const params = new URLSearchParams(window.location.search);
    return params.get('q') || '';
}

function loadSearch() {
    currentQuery = getQuery();
    if (!currentQuery) {
        document.getElementById('search-results').innerHTML = '<p>Введите поисковый запрос</p>';
        document.getElementById('search-pagination').innerHTML = '';
        return;
    }
    fetch(`/api/tracks?q=${encodeURIComponent(currentQuery)}&page=${currentPage}&per_page=20`)
        .then(r => r.json())
        .then(data => {
            const tracks = data.tracks;
            totalPages = data.total_pages;
            renderTracks(tracks);
            renderPagination();
        });
}

function renderTracks(tracks) {
    const container = document.getElementById('search-results');
    if (!tracks.length) {
        container.innerHTML = '<p>Ничего не найдено</p>';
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

        const likeBtn = document.createElement('button');
        likeBtn.textContent = (track.user_liked ? '❤️' : '🤍') + ' ' + (track.likes || 0);
        likeBtn.className = 'btn btn-sm btn-outline-danger';
        likeBtn.onclick = (e) => {
            e.stopPropagation();
            const newValue = track.user_liked ? 0 : 1;
            fetch('/api/rate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ track_id: track.id, value: newValue })
            }).then(res => {
                if (res.ok) {
                    location.reload();
                } else if (res.status === 403) alert('Нужно войти');
                else alert('Ошибка');
            });
        };
        btnContainer.appendChild(likeBtn);

        const dislikeBtn = document.createElement('button');
        dislikeBtn.textContent = (track.user_disliked ? '💔' : '🖤') + ' ' + (track.dislikes || 0);
        dislikeBtn.className = 'btn btn-sm btn-outline-secondary';
        dislikeBtn.onclick = (e) => {
            e.stopPropagation();
            const newValue = track.user_disliked ? 0 : -1;
            fetch('/api/rate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ track_id: track.id, value: newValue })
            }).then(res => {
                if (res.ok) location.reload();
                else if (res.status === 403) alert('Нужно войти');
                else alert('Ошибка');
            });
        };
        btnContainer.appendChild(dislikeBtn);

        const addBtn = createAddToPlaylistButton(track);
        addBtn.classList.add('btn', 'btn-sm', 'btn-outline-info');
        btnContainer.appendChild(addBtn);

        card.appendChild(btnContainer);
        container.appendChild(card);
    });
}

function renderPagination() {
    const container = document.getElementById('search-pagination');
    if (totalPages <= 1) {
        container.innerHTML = '';
        return;
    }
    container.innerHTML = `
        <button class="btn btn-sm btn-outline-light" id="prev-page" ${currentPage <= 1 ? 'disabled' : ''}><- Предыдущая</button>
        <span class="mx-2">Страница ${currentPage} из ${totalPages}</span>
        <button class="btn btn-sm btn-outline-light" id="next-page" ${currentPage >= totalPages ? 'disabled' : ''}>Следующая -></button>
    `;
    document.getElementById('prev-page')?.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            loadSearch();
        }
    });
    document.getElementById('next-page')?.addEventListener('click', () => {
        if (currentPage < totalPages) {
            currentPage++;
            loadSearch();
        }
    });
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]));
}

document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    const clearBtn = document.getElementById('clear-search');

    if (searchInput) {
        const query = getQuery();
        if (query) searchInput.value = query;
    }

    function performSearch() {
        if (!searchInput) return;
        const q = searchInput.value.trim();
        if (q) {
            window.location.href = `/search?q=${encodeURIComponent(q)}`;
        }
    }

    if (searchBtn) {
        searchBtn.addEventListener('click', performSearch);
    }
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
    if (clearBtn) {
        clearBtn.addEventListener('click', function() {
            if (searchInput) searchInput.value = '';
            window.location.href = '/';
        });
    }

    if (document.getElementById('search-results')) {
        loadSearch();
    }
});