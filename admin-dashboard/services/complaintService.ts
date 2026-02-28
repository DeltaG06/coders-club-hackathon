import { Complaint, DashboardStats, ChatMessage } from '@/types/complaint';

// Backend base URL (fallbacks to local dev port 5009)
const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5009';

// ── Helpers ──────────────────────────────────────────────────────────────

const get = async (path: string) => {
    const res = await fetch(`${API}${path}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`GET ${path} failed: ${res.status}`);
    const json = await res.json();
    return json.data;
};

const patch = async (path: string, body: object) => {
    const res = await fetch(`${API}${path}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`PATCH ${path} failed: ${res.status}`);
    const json = await res.json();
    return json.data;
};

const post = async (path: string, body: object) => {
    const res = await fetch(`${API}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`POST ${path} failed: ${res.status}`);
    const json = await res.json();
    return json.data;
};

// ── API Service ──────────────────────────────────────────────────────────

export const getAllComplaints = (): Promise<Complaint[]> =>
    get('/api/complaints');

export const getComplaintById = (id: string): Promise<Complaint> =>
    get(`/api/complaints/${id}`);

export const updateComplaintStatus = (
    id: string,
    status: Complaint['status'],
    _notes?: string
): Promise<Complaint> =>
    patch(`/api/complaints/${id}/status`, { status });

export const getDashboardStats = async (): Promise<DashboardStats> => {
    const complaints: Complaint[] = await getAllComplaints();

    const byCategory = Object.entries(
        complaints.reduce((acc, c) => {
            acc[c.category] = (acc[c.category] || 0) + 1;
            return acc;
        }, {} as Record<string, number>)
    ).map(([category, count]) => ({ category, count }));

    const byStatus = Object.entries(
        complaints.reduce((acc, c) => {
            acc[c.status] = (acc[c.status] || 0) + 1;
            return acc;
        }, {} as Record<string, number>)
    ).map(([status, count]) => ({ status, count }));

    return {
        total: complaints.length,
        highUrgency: complaints.filter(c => c.urgency === 'High' || c.urgency === 'Critical').length,
        resolved: complaints.filter(c => c.status === 'Resolved').length,
        avgResolutionDays: 3.2,
        byCategory,
        byStatus,
    };
};

export const sendAdminChatMessage = async (
    message: string,
    history: ChatMessage[]
): Promise<string> => {
    const data = await post('/api/chat', {
        message,
        history: history.map(m => ({ role: m.role, content: m.content })),
    });
    return data.content as string;
};
