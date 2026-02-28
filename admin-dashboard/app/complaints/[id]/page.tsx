'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import { getComplaintById, updateComplaintStatus } from '@/services/complaintService';
import { Complaint, Status } from '@/types/complaint';
import { urgencyColors, statusColors } from '@/theme/colors';
import {
    ArrowLeft, MapPin, User, Calendar, Brain, Clock,
    Shield, Image as ImageIcon, StickyNote, CheckCircle
} from 'lucide-react';

const STATUSES: Status[] = ['Submitted', 'In Progress', 'Resolved', 'Rejected'];

function InfoField({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">{label}</p>
            <p className="text-sm font-semibold text-slate-700">{value}</p>
        </div>
    );
}

export default function ComplaintDetailPage() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const [complaint, setComplaint] = useState<Complaint | null>(null);
    const [loading, setLoading] = useState(true);
    const [notes, setNotes] = useState('');
    const [saving, setSaving] = useState(false);
    const [status, setStatus] = useState<Status>('Submitted');
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        getComplaintById(id).then(data => {
            if (data) {
                setComplaint(data);
                setStatus(data.status);
                setNotes(data.internalNotes || '');
            }
            setLoading(false);
        });
    }, [id]);

    const handleSave = async () => {
        if (!complaint) return;
        setSaving(true);
        await updateComplaintStatus(id, status, notes);
        setComplaint(prev => prev ? { ...prev, status, internalNotes: notes } : prev);
        setSaving(false);
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
    };

    if (loading) {
        return (
            <div className="flex-1 flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-[#1B3A6B] border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!complaint) {
        return (
            <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-slate-500 text-lg font-medium">Complaint not found</p>
                    <button onClick={() => router.back()} className="mt-4 text-sky-500 hover:underline text-sm">Go back</button>
                </div>
            </div>
        );
    }

    return (
        <div className="flex-1">
            <Header title={`Complaint ${complaint.id}`} subtitle={complaint.category} />
            <div className="p-8 max-w-5xl mx-auto space-y-6">
                {/* Back */}
                <button
                    onClick={() => router.back()}
                    className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 transition-colors"
                >
                    <ArrowLeft size={16} /> Back to Complaints
                </button>

                {/* Top Badges */}
                <div className="flex flex-wrap gap-3 items-center">
                    <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${urgencyColors[complaint.urgency]}`}>
                        {complaint.urgency} Urgency
                    </span>
                    <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${statusColors[complaint.status]}`}>
                        {complaint.status}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">{complaint.id}</span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left column — main detail */}
                    <div className="lg:col-span-2 space-y-5">
                        {/* Description */}
                        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                            <h2 className="text-sm font-semibold text-slate-600 mb-3 flex items-center gap-2">
                                <StickyNote size={15} /> Complaint Description
                            </h2>
                            <p className="text-slate-700 leading-relaxed">{complaint.description}</p>
                        </div>

                        {/* Meta details */}
                        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                            <h2 className="text-sm font-semibold text-slate-600 mb-4">Details</h2>
                            <div className="grid grid-cols-2 gap-5">
                                <div className="flex gap-2">
                                    <User size={16} className="text-slate-400 mt-0.5 shrink-0" />
                                    <InfoField label="Submitted By" value={complaint.submittedBy || 'Anonymous'} />
                                </div>
                                <div className="flex gap-2">
                                    <MapPin size={16} className="text-slate-400 mt-0.5 shrink-0" />
                                    <InfoField label="Location" value={complaint.location || 'Not specified'} />
                                </div>
                                <div className="flex gap-2">
                                    <Calendar size={16} className="text-slate-400 mt-0.5 shrink-0" />
                                    <InfoField label="Created At" value={new Date(complaint.createdAt).toLocaleString('en-IN')} />
                                </div>
                                <div className="flex gap-2">
                                    <Clock size={16} className="text-slate-400 mt-0.5 shrink-0" />
                                    <InfoField label="Est. Resolution" value={complaint.estimatedResolution} />
                                </div>
                            </div>
                        </div>

                        {/* Photo Evidence */}
                        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                            <h2 className="text-sm font-semibold text-slate-600 mb-3 flex items-center gap-2">
                                <ImageIcon size={15} /> Photo Evidence
                            </h2>
                            {complaint.imageUrl ? (
                                <img
                                    src={complaint.imageUrl}
                                    alt="Evidence"
                                    className="rounded-lg w-full max-h-80 object-cover border border-slate-200"
                                />
                            ) : (
                                <div className="border-2 border-dashed border-slate-200 rounded-lg p-10 flex flex-col items-center text-slate-400">
                                    <ImageIcon size={32} className="mb-2" />
                                    <p className="text-sm">No photo uploaded for this complaint</p>
                                </div>
                            )}
                        </div>

                        {/* Internal Notes */}
                        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                            <h2 className="text-sm font-semibold text-slate-600 mb-3 flex items-center gap-2">
                                <StickyNote size={15} /> Internal Notes
                            </h2>
                            <textarea
                                value={notes}
                                onChange={e => setNotes(e.target.value)}
                                placeholder="Add internal notes for your department..."
                                rows={4}
                                className="w-full text-sm border border-slate-200 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-sky-300 text-slate-700 resize-none"
                            />
                        </div>
                    </div>

                    {/* Right column — AI + Status */}
                    <div className="space-y-5">
                        {/* AI Classification */}
                        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                            <h2 className="text-sm font-semibold text-slate-600 mb-4 flex items-center gap-2">
                                <Brain size={15} /> AI Classification
                            </h2>
                            <div className="space-y-3">
                                <div>
                                    <p className="text-xs text-slate-400 mb-1">Category</p>
                                    <p className="text-sm font-bold text-[#1B3A6B]">{complaint.category}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-400 mb-1">Assigned Department</p>
                                    <p className="text-sm font-semibold text-slate-700">{complaint.department}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-400 mb-2">Confidence Score</p>
                                    <div className="flex items-center gap-2">
                                        <div className="flex-1 bg-slate-100 rounded-full h-2">
                                            <div
                                                className="h-2 rounded-full bg-gradient-to-r from-[#1B3A6B] to-sky-400"
                                                style={{ width: `${Math.round(complaint.confidence * 100)}%` }}
                                            />
                                        </div>
                                        <span className="text-sm font-bold text-[#1B3A6B]">{Math.round(complaint.confidence * 100)}%</span>
                                    </div>
                                </div>
                                <div className="pt-2 border-t border-slate-100">
                                    <div className="flex items-center gap-2 text-xs text-slate-500">
                                        <Shield size={12} className="text-sky-500" />
                                        <span>Gemini AI — powered classification</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Status Update */}
                        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                            <h2 className="text-sm font-semibold text-slate-600 mb-4">Update Status</h2>
                            <select
                                value={status}
                                onChange={e => setStatus(e.target.value as Status)}
                                className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2.5 mb-4 focus:outline-none focus:ring-2 focus:ring-sky-300 text-slate-700"
                            >
                                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className="w-full py-2.5 text-sm font-semibold rounded-lg bg-[#1B3A6B] text-white hover:bg-[#2A52A0] transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
                            >
                                {saving ? (
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                ) : saved ? (
                                    <><CheckCircle size={15} /> Saved!</>
                                ) : (
                                    'Save Changes'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
