// ═══════════════════════════════════════════════════════
//  api.js — Client API Etud'MAPS
//  Tous les appels vers le backend Node.js centralisés ici
// ═══════════════════════════════════════════════════════

const API_BASE = 'http://localhost:3000/api';

// ── Utilitaire fetch avec gestion d'erreur ────────────
async function apiFetch(endpoint, options = {}) {
    try {
        const res = await fetch(`${API_BASE}${endpoint}`, {
            headers: { 'Content-Type': 'application/json' },
            ...options
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.message || `HTTP ${res.status}`);
        }
        return await res.json();
    } catch (err) {
        console.error(`[API] ${endpoint} →`, err.message);
        throw err;
    }
}

// ── Écoles ────────────────────────────────────────────
const SchoolsAPI = {
    /** Toutes les écoles avec leur nombre de logements proches */
    getAll: () => apiFetch('/schools'),
    /** Détail d'une école */
    getById: (id) => apiFetch(`/schools/${id}`)
};

// ── Logements ─────────────────────────────────────────
const ListingsAPI = {
    /**
     * Liste filtrée de logements
     * @param {{ school_id?, budget?, max_dist?, disponible? }} params
     */
    getAll: (params = {}) => {
        const qs = new URLSearchParams(
            Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ''))
        ).toString();
        return apiFetch(`/listings${qs ? '?' + qs : ''}`);
    },
    /**
     * Détail d'un logement avec transports + itinéraire
     * @param {number} id
     * @param {number|null} school_id
     */
    getById: (id, school_id = null) => {
        const qs = school_id ? `?school_id=${school_id}` : '';
        return apiFetch(`/listings/${id}${qs}`);
    }
};

// ── Stations ──────────────────────────────────────────
const StationsAPI = {
    getAll:  () => apiFetch('/stations'),
    getNear: (lat, lng, limit = 3) => apiFetch(`/stations/near?lat=${lat}&lng=${lng}&limit=${limit}`)
};

// Export global
window.EtudAPI = { SchoolsAPI, ListingsAPI, StationsAPI };