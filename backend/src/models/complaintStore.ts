import { db } from '../config/firebase';
import { Complaint, Status } from '../types';

const COL = 'complaints';

// ── Read ──────────────────────────────────────────────────────────────────────

export const getAll = async (): Promise<Complaint[]> => {
    const snap = await db
        .collection(COL)
        .orderBy('createdAt', 'desc')
        .get();
    return snap.docs.map(doc => doc.data() as Complaint);
};

export const getById = async (id: string): Promise<Complaint | null> => {
    const doc = await db.collection(COL).doc(id).get();
    if (!doc.exists) return null;
    return doc.data() as Complaint;
};

// ── Write ─────────────────────────────────────────────────────────────────────

export const create = async (complaint: Complaint): Promise<Complaint> => {
    await db.collection(COL).doc(complaint.id).set(complaint);
    return complaint;
};

export const updateStatus = async (
    id: string,
    status: Status
): Promise<Complaint | null> => {
    const ref = db.collection(COL).doc(id);
    const doc = await ref.get();
    if (!doc.exists) return null;
    await ref.update({ status });
    return { ...(doc.data() as Complaint), status };
};
