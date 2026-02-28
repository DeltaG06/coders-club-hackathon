// ─────────────────────────────────────────────────────────────────────────────
// Firebase Auth Service — uses Firebase REST API (no native module needed)
// ─────────────────────────────────────────────────────────────────────────────

const FIREBASE_WEB_API_KEY = "AIzaSyDnxbQRo4U8-ux2KRNvc23WBMpu3mn51PI"; // ← paste from Firebase Console → Project Settings → Web API Key
const AUTH_BASE = `https://identitytoolkit.googleapis.com/v1/accounts`;

// In-memory current user (survives screen navigation within a session)
let _currentUser = null; // { uid, email, idToken, refreshToken }

// ── Core Auth Calls ───────────────────────────────────────────────────────

const authFetch = async (endpoint, body) => {
    const res = await fetch(`${AUTH_BASE}:${endpoint}?key=${FIREBASE_WEB_API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...body, returnSecureToken: true }),
    });
    const json = await res.json();
    if (!res.ok) {
        const msg = json.error?.message || 'Auth error';
        throw new Error(msg);
    }
    return json;
};

// ── Public API ────────────────────────────────────────────────────────────

export const signUp = async (email, password) => {
    const data = await authFetch('signUp', { email, password });
    _currentUser = {
        uid: data.localId,
        email: data.email,
        idToken: data.idToken,
        refreshToken: data.refreshToken,
    };
    return _currentUser;
};

export const signIn = async (email, password) => {
    const data = await authFetch('signInWithPassword', { email, password });
    _currentUser = {
        uid: data.localId,
        email: data.email,
        idToken: data.idToken,
        refreshToken: data.refreshToken,
    };
    return _currentUser;
};

export const signOut = () => {
    _currentUser = null;
};

export const getCurrentUser = () => _currentUser;

export const getIdToken = () => _currentUser?.idToken ?? null;

/**
 * Refresh the ID token (expires after 1 hour).
 * Call this before any API request if needed.
 */
export const refreshIdToken = async () => {
    if (!_currentUser?.refreshToken) return null;
    const res = await fetch(
        `https://securetoken.googleapis.com/v1/token?key=${FIREBASE_WEB_API_KEY}`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ grant_type: 'refresh_token', refresh_token: _currentUser.refreshToken }),
        }
    );
    const json = await res.json();
    if (res.ok && json.id_token) {
        _currentUser.idToken = json.id_token;
        _currentUser.refreshToken = json.refresh_token;
        return json.id_token;
    }
    return null;
};
