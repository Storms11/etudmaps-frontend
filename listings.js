// ═══════════════════════════════════════════════════════
//  listings.js — Page résultats logements
// ═══════════════════════════════════════════════════════
window.EtudAPI = { ListingsAPI } ;

// ── Lire les paramètres URL ───────────────────────────
const urlParams  = new URLSearchParams(window.location.search);
const schoolId   = urlParams.get('school_id')   || sessionStorage.getItem('selectedSchoolId');
const schoolName = urlParams.get('school_name') || sessionStorage.getItem('selectedSchoolName');
const budgetParam= urlParams.get('budget') || '';

// ── Navbar ────────────────────────────────────────────
window.addEventListener('scroll', () => {
    document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 40);
});
document.getElementById('hamburger').addEventListener('click', function () {
    const open = this.classList.toggle('open');
    this.setAttribute('aria-expanded', open);
    document.getElementById('mobileMenu').classList.toggle('open', open);
});

// ── Éléments DOM ─────────────────────────────────────
const noSchoolMsg  = document.getElementById('noSchoolMsg');
const listingsError= document.getElementById('listingsError');
const listingsGrid = document.getElementById('listingsGrid');
const emptyState   = document.getElementById('emptyState');
const rbSchoolName = document.getElementById('rbSchoolName');
const rbCount      = document.getElementById('rbCount');

function hide(...els) { els.forEach(e => e.classList.add('hidden')); }
function show(...els) { els.forEach(e => e.classList.remove('hidden')); }

// ── Charger les logements ─────────────────────────────
async function loadListings(params = {}) {
    hide(noSchoolMsg, listingsError, emptyState);
    listingsGrid.innerHTML = renderSkeletons(3);
    show(listingsGrid);

    try {
        const res = await ListingsAPI.getAll(params);

        // Mettre à jour le bandeau
        rbSchoolName.textContent = schoolName || 'Tous les logements';
        rbCount.textContent      = `${res.count} résultat${res.count > 1 ? 's' : ''}`;

        listingsGrid.innerHTML = '';

        if (res.count === 0) {
            hide(listingsGrid);
            show(emptyState);
            return;
        }

        res.data.forEach(listing => {
            listingsGrid.appendChild(buildCard(listing));
        });

    } catch (err) {
        hide(listingsGrid);
        show(listingsError);
    }
}

// ── Carte logement ────────────────────────────────────
function buildCard(l) {
    const card = document.createElement('article');
    card.className = 'listing-card';

    const imgSrc = l.image_url
        ? `http://localhost:3000/${l.image_url}`
        : null;

    const distBadge = (l.distance_to_school_km != null)
        ? `<span class="lc-tag dist">📍 ${l.distance_to_school_km.toFixed(1)} km de l'école</span>`
        : '';
    const tramBadge = l.tram_minutes
        ? `<span class="lc-tag time">🕐 ${l.tram_minutes} min tram</span>`
        : '';
    const stationBadge = l.nearest_station
        ? `<span class="lc-tag tram">${l.nearest_station.ligne} · ${l.nearest_station.nom}</span>`
        : '';
    const walkBadge = (l.walk_to_station_min != null)
        ? `<span class="lc-tag walk">🚶 ${l.walk_to_station_min} min à pied</span>`
        : '';

    card.innerHTML = `
        <div class="lc-image">
            ${imgSrc
                ? `<img src="${imgSrc}" alt="${l.titre}" class="lc-img" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">`
                : ''
            }
            <div class="lc-img-placeholder" ${imgSrc ? 'style="display:none"' : ''}>🏠</div>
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
            <div class="lc-tags">${distBadge}${tramBadge}${stationBadge}${walkBadge}</div>
            <div class="lc-footer">
                <div class="lc-rating">
                    <span class="stars">★★★★</span>★ <span>4.2</span>
                </div>
                <a href="detail.html?id=${l.id}${schoolId ? '&school_id='+schoolId : ''}" class="btn-card">
                    Voir le logement
                </a>
            </div>
        </div>
    `;
    return card;
}

// ── Skeletons ─────────────────────────────────────────
function renderSkeletons(n) {
    return Array(n).fill(`
        <article class="listing-card skeleton-card">
            <div class="lc-img-skel"></div>
            <div class="lc-body-skel">
                <div class="skel-line w60"></div>
                <div class="skel-line w40"></div>
                <div class="skel-line w80"></div>
            </div>
        </article>
    `).join('');
}

// ── Filtres ───────────────────────────────────────────
document.getElementById('filterApplyBtn').addEventListener('click', applyFilters);
document.getElementById('filterBudget').addEventListener('change', applyFilters);
document.getElementById('filterDist').addEventListener('change', applyFilters);

function applyFilters() {
    const budget  = document.getElementById('filterBudget').value;
    const maxDist = document.getElementById('filterDist').value;

    const params = {};
    if (schoolId) params.school_id = schoolId;
    if (budget)   params.budget    = budget;
    if (maxDist)  params.max_dist  = maxDist;

    loadListings(params);
}

// ── Pré-remplir filtre budget depuis URL ──────────────
if (budgetParam) {
    document.getElementById('filterBudget').value = budgetParam;
}

// ── Init ──────────────────────────────────────────────
if (!schoolId) {
    show(noSchoolMsg);
    hide(listingsGrid);
    rbSchoolName.textContent = 'Sélectionne une école';
    rbCount.textContent      = '';
    // Charger quand même tous les logements en arrière-plan
    loadListings({});
} else {
    const params = { school_id: schoolId };
    if (budgetParam) params.budget = budgetParam;
    loadListings(params);
}