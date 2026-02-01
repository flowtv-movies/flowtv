/**
 * FLOWTV MASTER ENGINE
 * Handles: Data Sync, Hero Logic, Row Rendering, Search, and History
 */

// --- 1. CONFIGURATION & DATABASE ---
const DB_KEY = 'flowtv_db';
const HISTORY_KEY = 'flowtv_history';

// Get data from LocalStorage or initialize empty
let db = JSON.parse(localStorage.getItem(DB_KEY)) || { movies: [], series: [] };

// --- 2. INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    initHome();
    initNavbarEffect();
    initSearchModal();
});

// --- 3. HOME PAGE ENGINE ---
function initHome() {
    const heroTitle = document.getElementById('hero-title');
    if (!heroTitle) return; // Exit if not on index.html

    renderContinueWatching();
    renderRows();
    setupHero();
}

// --- 4. CONTINUE WATCHING LOGIC ---
function renderContinueWatching() {
    const history = JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
    const section = document.getElementById('continue-watching-section');
    const grid = document.getElementById('continue-watching-grid');

    if (history.length === 0) {
        if (section) section.style.display = 'none';
        return;
    }

    if (section) section.style.display = 'block';

    // Find full item details from DB for each history item
    const allContent = [...db.movies, ...db.series];
    
    grid.innerHTML = history.map(hItem => {
        const item = allContent.find(i => i.id === hItem.id) || 
                     // Check episodes inside series if id is an episode
                     db.series.flatMap(s => s.seasons.flatMap(sea => sea.episodes)).find(ep => ep.id === hItem.id);
        
        if (!item) return '';

        return `
            <div class="movie-card">
                <div class="progress-container">
                    <div class="progress-bar" style="width: ${hItem.progress}%"></div>
                </div>
                <img src="${item.poster || item.thumb}" onclick="location.href='details.html?id=${item.parentSeriesId || item.id}'">
                <div class="card-info">
                    <div class="card-title">${item.title}</div>
                    <button class="btn-play-mini" onclick="location.href='watch.html?id=${hItem.id}'">Resume</button>
                </div>
            </div>
        `;
    }).join('');
}

// --- 5. RENDER CATEGORY ROWS ---
function renderRows() {
    const movieGrid = document.getElementById('trending-movies-grid');
    const seriesGrid = document.getElementById('trending-series-grid');

    if (movieGrid && db.movies) {
        movieGrid.innerHTML = db.movies.slice(0, 6).map(movie => createCard(movie)).join('');
    }

    if (seriesGrid && db.series) {
        seriesGrid.innerHTML = db.series.slice(0, 6).map(s => createCard(s)).join('');
    }
}

function createCard(item) {
    return `
        <div class="movie-card" onclick="location.href='details.html?id=${item.id}'">
            <img src="${item.poster}" alt="${item.title}" loading="lazy">
            <div class="card-info">
                <div class="card-title">${item.title}</div>
            </div>
        </div>
    `;
}

// --- 6. HERO SECTION SETUP ---
function setupHero() {
    const hero = db.movies[0] || db.series[0];
    if (!hero) return;

    document.getElementById('hero').style.backgroundImage = `url(${hero.backdrop})`;
    document.getElementById('hero-title').textContent = hero.title;
    document.getElementById('hero-desc').textContent = hero.desc;
    document.getElementById('hero-play-btn').onclick = () => {
        location.href = `details.html?id=${hero.id}`;
    };
}

// --- 7. SEARCH ENGINE ---
function initSearchModal() {
    const searchBtn = document.getElementById('searchBtn');
    const closeBtn = document.getElementById('closeSearch');
    const modal = document.getElementById('search-modal');
    const input = document.getElementById('searchInput');
    const results = document.getElementById('search-results');

    if (!searchBtn) return;

    searchBtn.onclick = () => modal.classList.add('active');
    closeBtn.onclick = () => modal.classList.remove('active');

    input.oninput = (e) => {
        const query = e.target.value.toLowerCase();
        if (query.length < 2) {
            results.innerHTML = '';
            return;
        }

        const all = [...db.movies, ...db.series];
        const filtered = all.filter(item => 
            item.title.toLowerCase().includes(query) || 
            item.genre.some(g => g.toLowerCase().includes(query))
        );

        results.innerHTML = filtered.map(item => createCard(item)).join('');
    };
}

// --- 8. UI EFFECTS ---
function initNavbarEffect() {
    const navbar = document.getElementById('navbar');
    window.onscroll = () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    };
}

// --- 9. GLOBAL UTILITIES ---
window.clearHistory = () => {
    if (confirm("Clear all watch history?")) {
        localStorage.removeItem(HISTORY_KEY);
        location.reload();
    }
};