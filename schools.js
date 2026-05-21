// ═══════════════════════════════════════════════════════
//  schools.js — Page sélection école
// ═══════════════════════════════════════════════════════
window.EtudAPI = { SchoolsAPI } ;

const SCHOOL_META = {
    'EIGSI':           { icon: '🏗️', meta: 'Maarif · Génie des Systèmes Industriels' },
    'EMSI':            { icon: '💻', meta: 'Mers Sultan · Informatique & Management' },
    'HASSAN':          { icon: '🎓', meta: 'Aïn Chock · Multi-facultés' },
    'HESTIM':          { icon: '📐', meta: 'Centre-ville · Ingénierie & Management' },
    'MUNDIAPOLIS':     { icon: '🌍', meta: 'Bouskoura · Bilingue Français-Anglais' },
    'FACULTÉ':         { icon: '⚕️', meta: 'Médecine & Pharmacie' },
    'UM VI':           { icon: '🏛️', meta: 'Annexe Casablanca' },
    'DEFAULT':         { icon: '🏫', meta: 'Casablanca' }
};

function getSchoolMeta(name) {
    const n = name.toUpperCase();
    for (const [key, val] of Object.entries(SCHOOL_META)) {
        if (n.includes(key)) return val;
    }
    return SCHOOL_META['DEFAULT'];
}

// Navbar
window.addEventListener('scroll', () => {
    document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 40);
});
document.getElementById('hamburger').addEventListener('click', function () {
    const open = this.classList.toggle('open');
    this.setAttribute('aria-expanded', open);
    document.getElementById('mobileMenu').classList.toggle('open', open);
});

// ── Charger les écoles ────────────────────────────────
let allSchools = [];

async function loadSchools() {
    const list  = document.getElementById('schoolList');
    const error = document.getElementById('schoolsError');

    try {
        const res = await SchoolsAPI.getAll();
        allSchools = res.data;
        renderSchools(allSchools);
    } catch (err) {
        list.innerHTML = '';
        error.classList.remove('hidden');
    }
}

function renderSchools(schools) {
    const list = document.getElementById('schoolList');
    list.innerHTML = '';

    if (schools.length === 0) {
        list.innerHTML = '<p class="load-error" style="padding:20px 0;">Aucune école trouvée.</p>';
        return;
    }

    schools.forEach(school => {
        const { icon, meta } = getSchoolMeta(school.nom);
        const item = document.createElement('div');
        item.className = 'school-item';
        item.innerHTML = `
            <div class="si-icon">${icon}</div>
            <div class="si-info">
                <div class="si-name">${school.nom}</div>
                <div class="si-meta">${meta}</div>
            </div>
            <div class="si-count">${school.logements_count} logements</div>
            <svg class="si-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        `;
        item.addEventListener('click', () => {
            // Sauvegarder le choix et naviguer
            sessionStorage.setItem('selectedSchoolId',   school.id);
            sessionStorage.setItem('selectedSchoolName', school.nom);
            window.location.href = `listings.html?school_id=${school.id}&school_name=${encodeURIComponent(school.nom)}`;
        });
        list.appendChild(item);
    });
}

// ── Recherche filtrante ───────────────────────────────
document.getElementById('schoolSearchInput').addEventListener('input', function () {
    const q = this.value.toLowerCase().trim();
    if (!q) { renderSchools(allSchools); return; }
    renderSchools(allSchools.filter(s => s.nom.toLowerCase().includes(q)));
});

// ── Init ──────────────────────────────────────────────
loadSchools();