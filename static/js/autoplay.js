const player = document.getElementById('player');

player.onended = () => {
    const btns = Array.from(document.querySelectorAll('#track-list button'))
        .filter(btn => btn.textContent.includes('Воспроизвести'));
    
    if (btns.length === 0) return;
    
    const currentTitle = document.getElementById('current-track').textContent;
    
    let currentIndex = -1;
    for (let i = 0; i < btns.length; i++) {
        let card = btns[i].parentElement;
        
        if (card) {
            const fullTitle = card.querySelector('strong').textContent;
            const trackName = fullTitle.split(' - ')[0];
            
            if (trackName === currentTitle) {
                currentIndex = i;
                break;
            }
        }
    }
    
    let nextIndex = 0;
    if (currentIndex !== -1 && currentIndex + 1 < btns.length) {
        nextIndex = currentIndex + 1;
    }
    
    btns[nextIndex].click();
};