import { getIdToken } from './authService';

const BASE_URL = 'http://172.26.17.57:5009'; // ← real device on same WiFi — update IP to your machine's
//const BASE_URL = 'http://10.0.2.2:5009';        // ← Android emulator (maps to host localhost)

// ── Helpers ────────────────────────────────────────────────────────────────

const authHeaders = () => ({
    'Content-Type': 'application/json',
    ...(getIdToken() ? { Authorization: `Bearer ${getIdToken()}` } : {}),
});

const post = async (path, body) => {
    const res = await fetch(`${BASE_URL}${path}`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(body),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || `POST ${path} failed`);
    return json.data;
};

const get = async (path) => {
    const res = await fetch(`${BASE_URL}${path}`, {
        headers: authHeaders(),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || `GET ${path} failed`);
    return json.data;
};

const patchReq = async (path, body) => {
    const res = await fetch(`${BASE_URL}${path}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify(body),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || `PATCH ${path} failed`);
    return json.data;
};

// ── Image Upload ────────────────────────────────────────────────────────────

/**
 * Uploads a local image URI to the backend, which stores it in Cloudinary.
 * Returns a permanent HTTPS URL.
 */
const uploadImage = async (localUri) => {
    const filename = localUri.split('/').pop() || 'photo.jpg';
    const ext = filename.split('.').pop() || 'jpg';
    const mimeType = `image/${ext === 'jpg' ? 'jpeg' : ext}`;

    const formData = new FormData();
    formData.append('image', {
        uri: localUri,
        name: filename,
        type: mimeType,
    });

    const res = await fetch(`${BASE_URL}/api/upload/image`, {
        method: 'POST',
        body: formData,
        // Do NOT set Content-Type — React Native sets it with boundary automatically
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Image upload failed');
    return json.data.imageUrl; // permanent Cloudinary HTTPS URL
};

// ── API ─────────────────────────────────────────────────────────────────────

export const submitComplaint = async (formData) => {
    // 1. If user attached a photo, upload it first and get a permanent URL
    let imageUrl = null;
    if (formData.imageUri) {
        try {
            imageUrl = await uploadImage(formData.imageUri);
        } catch (err) {
            console.warn('[submitComplaint] Image upload failed, submitting without image:', err.message);
        }
    }

    // 2. Submit the complaint with the Cloudinary URL (or null if upload failed)
    return post('/api/complaints', {
        description: formData.description,
        location: formData.location,
        imageUrl,
    });
};

export const getComplaints = () => get('/api/complaints');

export const getComplaintById = (id) => get(`/api/complaints/${id}`);

export const updateComplaintStatus = (id, status) =>
    patchReq(`/api/complaints/${id}/status`, { status });

export const sendChatMessage = async (message, history) => {
    const data = await post('/api/chat', {
        message,
        history: (history || []).map(m => ({ role: m.sender === 'user' ? 'admin' : 'assistant', content: m.text })),
    });
    return { text: data.content, sender: 'bot', timestamp: new Date().toISOString() };
};
