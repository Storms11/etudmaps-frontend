// ═══════════════════════════════════════════════════════
//  index.js — Page d'accueil Etud'MAPS
// ═══════════════════════════════════════════════════════
if (!window.EtudAPI) {
    console.error("❌ API non chargée ! Vérifie api.js");
}
window.EtudAPI = { SchoolsAPI, ListingsAPI, StationsAPI }  || {};


// ── Icônes par école ──────────────────────────────────
const SCHOOL_ICONS = {
    'EIGSI':           '🏗️',
    'EMSI':            '💻',
    'Hassan':          '🎓',
    'Hestim':          '📐',
    'Mundiapolis':     '🌍',
    'Faculté':         '⚕️',
    'default':         '🏫'
};

function getSchoolIcon(name) {
    const n = name.toUpperCase();
    if (n.includes('EIGSI'))      return '🏗️';
    if (n.includes('EMSI'))       return '💻';
    if (n.includes('HASSAN'))     return '🎓';
    if (n.includes('HESTIM'))     return '📐';
    if (n.includes('MUNDIAPOLIS'))return '🌍';
    if (n.includes('FACULTÉ') || n.includes('MEDECINE')) return '⚕️';
    if (n.includes('UM VI') || n.includes('MOHAMMED')) return '🏛️';
    return '🏫';
}

// ── Navbar scroll ─────────────────────────────────────
window.addEventListener('scroll', () => {
    document.getElementById('navbar')
        .classList.toggle('scrolled', window.scrollY > 40);
});

// ── Hamburger ─────────────────────────────────────────
document.getElementById('hamburger').addEventListener('click', function () {
    const open = this.classList.toggle('open');
    this.setAttribute('aria-expanded', open);
    document.getElementById('mobileMenu').classList.toggle('open', open);
});

// ── Charger les stats hero + select école ─────────────
async function loadHeroData() {

    // 1. Écoles — critique : le select DOIT être rempli
    try {
        const schoolsRes = await SchoolsAPI.getAll();
        const schools = schoolsRes.data || [];

        // Remplir le <select> hero
        const select = document.getElementById('heroSchoolSelect');
        // Vider les options statiques éventuelles sauf le placeholder
        while (select.options.length > 1) select.remove(1);

        schools.forEach(school => {
            const opt = document.createElement('option');
            opt.value = school.id;
            opt.textContent = `${getSchoolIcon(school.nom)}  ${school.nom}`;
            select.appendChild(opt);
        });

        // Stat écoles
        animateCount('statSchools', schools.length);

    } catch (err) {
        console.error('Impossible de charger les écoles :', err);
        const select = document.getElementById('heroSchoolSelect');
        const opt = document.createElement('option');
        opt.disabled = true;
        opt.textContent = '⚠️ Serveur inaccessible (port 3000)';
        select.appendChild(opt);
    }

    // 2. Logements — non bloquant
    try {
        const listingsRes = await ListingsAPI.getAll();
        animateCount('statListings', listingsRes.count ?? listingsRes.data?.length ?? 0);
    } catch (_) {
        document.getElementById('statListings').textContent = '—';
    }

    // 3. Stations — non bloquant
    try {
        const stationsRes = await StationsAPI.getAll();
        animateCount('statStations', stationsRes.data?.length ?? 0);
    } catch (_) {
        document.getElementById('statStations').textContent = '—';
    }
}

// ── Animer les chiffres ───────────────────────────────
function animateCount(elId, target) {
    const el = document.getElementById(elId);
    if (!el) return;
    const duration = 1200;
    const start = performance.now();
    const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(ease * target);
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = target;
    };
    requestAnimationFrame(step);
}

// ── Charger les écoles (section chips) ────────────────
async function loadSchoolsSection() {
    const grid = document.getElementById('schoolsGrid');
    try {
        const res = await SchoolsAPI.getAll();
        grid.innerHTML = '';
        res.data.forEach(school => {
            const btn = document.createElement('button');
            btn.className = 'school-chip';
            btn.innerHTML = `
                <span class="sc-icon">${getSchoolIcon(school.nom)}</span>
                <span class="sc-name">${school.nom}</span>
                <span class="sc-count">${school.logements_count}</span>
            `;
            btn.addEventListener('click', () => {
                window.location.href = `listings.html?school_id=${school.id}&school_name=${encodeURIComponent(school.nom)}`;
            });
            grid.appendChild(btn);
        });
    } catch (err) {
        grid.innerHTML = '<p class="load-error">Impossible de charger les écoles.</p>';
    }
}

// ── Charger les logements vedettes ────────────────────
async function loadFeaturedListings() {
    const grid = document.getElementById('featuredGrid');
    try {
        const res = await ListingsAPI.getAll({ disponible: '1' });
        grid.innerHTML = '';

        const items = res.data.slice(0, 3);
        if (items.length === 0) {
            grid.innerHTML = '<p class="load-error">Aucun logement disponible.</p>';
            return;
        }

        items.forEach(listing => {
            grid.appendChild(buildListingCard(listing));
        });
    } catch (err) {
        grid.innerHTML = '<p class="load-error">Impossible de charger les logements.</p>';
    }
}

// ── Construire une carte logement ─────────────────────
function buildListingCard(l) {
    const card = document.createElement('article');
    card.className = 'listing-card';

    const imgSrc = l.image_url
        ? `http://localhost:3000/${l.image_url}`
        : null;

    const distBadge = l.distance_to_school_km !== null && l.distance_to_school_km !== undefined
        ? `<span class="lc-tag dist">📍 ${l.distance_to_school_km.toFixed(1)} km école</span>`
        : '';
    const tramBadge = l.tram_minutes
        ? `<span class="lc-tag time">🕐 ${l.tram_minutes} min tram</span>`
        : '';
    const stationBadge = l.nearest_station
        ? `<span class="lc-tag tram">${l.nearest_station.ligne} · ${l.nearest_station.nom}</span>`
        : '';

    card.innerHTML = `
        <div class="lc-image">
            ${imgSrc
                ? `<img src="${imgSrc}" alt="${l.titre}" class="lc-img" loading="lazy">`
                : `<div class="lc-img-placeholder">🏠</div>`
            }
            <div class="lc-badge ${l.disponible ? 'available' : 'full'}">
                ${l.disponible ? 'Disponible' : 'Complet'}
            </div>
        </div>
        <div class="lc-body">
            <div class="lc-top">
                <h3 class="lc-name">${l.titre}</h3>
                <div class="lc-price">${Number(l.prix).toLocaleString('fr-MA')} <span>MAD/mois</span></div>
            </div>
            <div class="lc-location">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                ${l.adresse}
            </div>
            <div class="lc-tags">${distBadge}${tramBadge}${stationBadge}</div>
            <div class="lc-footer">
                <div class="lc-rating">
                    <span class="stars">★★★★</span>★
                    <span>4.2 <em>(—)</em></span>
                </div>
                <a href="detail.html?id=${l.id}" class="btn-card">Voir le logement</a>
            </div>
        </div>
    `;
    return card;
}

// ── Bouton recherche hero ─────────────────────────────
document.getElementById('heroSearchBtn').addEventListener('click', () => {
    const schoolId = document.getElementById('heroSchoolSelect').value;
    const budget   = document.getElementById('heroBudgetSelect').value;

    if (!schoolId) {
        document.getElementById('heroSchoolSelect').style.borderColor = 'var(--teal)';
        window.location.href = 'schools.html';
        return;
    }

    const params = new URLSearchParams({ school_id: schoolId });
    if (budget) params.set('budget', budget);
    window.location.href = `listings.html?${params.toString()}`;
});

// ── Init ──────────────────────────────────────────────
loadHeroData();
loadSchoolsSection();
loadFeaturedListings();