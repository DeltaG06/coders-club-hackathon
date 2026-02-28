'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import { getAllComplaints, updateComplaintStatus } from '@/services/complaintService';
import { Complaint, Status, Urgency } from '@/types/complaint';
import { urgencyColors, statusColors } from '@/theme/colors';
import { useSocket } from '@/hooks/useSocket';
import { Search, Filter, ExternalLink, RefreshCw, Wifi, WifiOff } from 'lucide-react';

const STATUSES: Status[] = ['Submitted', 'In Progress', 'Resolved', 'Rejected'];

export default function ComplaintsPage() {
    const [complaints, setComplaints] = useState<Complaint[]>([]);
    const [filtered, setFiltered] = useState<Complaint[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterCategory, setFilterCategory] = useState('All');
    const [filterStatus, setFilterStatus] = useState('All');
    const [filterUrgency, setFilterUrgency] = useState('All');
    const [filterDept, setFilterDept] = useState('All');
    const [updating, setUpdating] = useState<string | null>(null);
    const [connected, setConnected] = useState(false);
    const [newBadge, setNewBadge] = useState(false);

    // Load initial data
    useEffect(() => {
        getAllComplaints().then(data => {
            setComplaints(data);
            setLoading(false);
        }).catch(() => setLoading(false));
    }, []);

    // Real-time Socket.IO
    useSocket({
        onComplaintNew: (complaint: Complaint) => {
            setComplaints(prev => [complaint, ...prev]);
            setNewBadge(true);
            setTimeout(() => setNewBadge(false), 4000);
        },
        onComplaintUpdated: (updated: Complaint) => {
            setComplaints(prev => prev.map(c => c.id === updated.id ? updated : c));
        },
    });

    // Detect socket connection status via periodic health check
    useEffect(() => {
        const check = async () => {
            try {
                const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5009';
                const res = await fetch(`${base}/health`);
                setConnected(res.ok);
            } catch {
                setConnected(false);
            }
        };
        check();
        const interval = setInterval(check, 10000);
        return () => clearInterval(interval);
    }, []);

    // Filter logic
    useEffect(() => {
        let result = [...complaints];
        if (search) result = result.filter(c =>
            c.id.toLowerCase().includes(search.toLowerCase()) ||
            c.description.toLowerCase().includes(search.toLowerCase())
        );
        if (filterCategory !== 'All') result = result.filter(c => c.category === filterCategory);
        if (filterStatus !== 'All') result = result.filter(c => c.status === filterStatus);
        if (filterUrgency !== 'All') result = result.filter(c => c.urgency === filterUrgency);
        if (filterDept !== 'All') result = result.filter(c => c.department === filterDept);
        setFiltered(result);
    }, [search, filterCategory, filterStatus, filterUrgency, filterDept, complaints]);

    const categories = ['All', ...Array.from(new Set(complaints.map(c => c.category)))];
    const departments = ['All', ...Array.from(new Set(complaints.map(c => c.department)))];
    const urgencies: (Urgency | 'All')[] = ['All', 'Critical', 'High', 'Medium', 'Low'];

    const handleStatusChange = async (id: string, status: Status) => {
        setUpdating(id);
        await updateComplaintStatus(id, status);
        // Optimistic update — socket will also confirm
        setComplaints(prev => prev.map(c => c.id === id ? { ...c, status } : c));
        setUpdating(null);
    };

    const FilterSelect = ({ label, value, onChange, options }: {
        label: string; value: string; onChange: (v: string) => void; options: string[];
    }) => (
        <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-slate-500">{label}</label>
            <select
                value={value}
                onChange={e => onChange(e.target.value)}
                className="text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-300"
            >
                {options.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
        </div>
    );

    return (
        <div className="flex-1">
            <Header title="Complaint Management" subtitle={`${filtered.length} complaints`} />
            <div className="p-8 space-y-6">

                {/* Connection + New Badge Bar */}
                <div className="flex items-center justify-between">
                    <div className={`flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-full ${connected ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'
                        }`}>
                        {connected
                            ? <><Wifi size={12} /> Live — synced with backend</>
                            : <><WifiOff size={12} /> Disconnected from backend</>
                        }
                    </div>
                    {newBadge && (
                        <div className="flex items-center gap-2 bg-sky-50 text-sky-600 text-xs font-semibold px-3 py-1.5 rounded-full animate-pulse">
                            <span className="w-2 h-2 bg-sky-500 rounded-full" />
                            New complaint received!
                        </div>
                    )}
                </div>

                {/* Search + Filters */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                        <Filter size={16} className="text-slate-500" />
                        <span className="font-semibold text-slate-700 text-sm">Search & Filter</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-medium text-slate-500">Search</label>
                            <div className="relative">
                                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    placeholder="ID or keyword..."
                                    className="w-full pl-8 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-300"
                                />
                            </div>
                        </div>
                        <FilterSelect label="Category" value={filterCategory} onChange={setFilterCategory} options={categories} />
                        <FilterSelect label="Status" value={filterStatus} onChange={setFilterStatus} options={['All', ...STATUSES]} />
                        <FilterSelect label="Urgency" value={filterUrgency} onChange={setFilterUrgency} options={urgencies} />
                        <FilterSelect label="Department" value={filterDept} onChange={setFilterDept} options={departments} />
                    </div>
                </div>

                {/* Table */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    {loading ? (
                        <div className="flex items-center justify-center h-48">
                            <div className="w-8 h-8 border-4 border-[#1B3A6B] border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-200">
                                        {['Complaint ID', 'Description', 'Category', 'Department', 'Urgency', 'Confidence', 'Status', 'Date', ''].map(h => (
                                            <th key={h} className="text-left text-xs font-semibold text-slate-500 px-5 py-3.5 uppercase tracking-wider whitespace-nowrap">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filtered.length === 0 ? (
                                        <tr>
                                            <td colSpan={9} className="text-center py-16 text-slate-400 text-sm">
                                                No complaints match your filters.
                                            </td>
                                        </tr>
                                    ) : filtered.map((c, idx) => (
                                        <tr key={c.id}
                                            className={`hover:bg-slate-50 transition-colors ${idx === 0 && newBadge ? 'bg-sky-50' : ''}`}
                                        >
                                            <td className="px-5 py-4">
                                                <span className="font-mono text-sm font-semibold text-[#1B3A6B]">{c.id}</span>
                                            </td>
                                            <td className="px-5 py-4 max-w-xs">
                                                <p className="text-sm text-slate-700 truncate">{c.description}</p>
                                                {c.location && <p className="text-xs text-slate-400 mt-0.5">{c.location}</p>}
                                            </td>
                                            <td className="px-5 py-4 text-sm text-slate-600 whitespace-nowrap">{c.category}</td>
                                            <td className="px-5 py-4 text-sm text-slate-600 max-w-[160px]">
                                                <p className="truncate">{c.department}</p>
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${urgencyColors[c.urgency]}`}>
                                                    {c.urgency}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="flex-1 bg-slate-200 rounded-full h-1.5 w-16">
                                                        <div className="h-1.5 rounded-full bg-[#1B3A6B]" style={{ width: `${Math.round(c.confidence * 100)}%` }} />
                                                    </div>
                                                    <span className="text-xs text-slate-600 font-medium">{Math.round(c.confidence * 100)}%</span>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4">
                                                {updating === c.id ? (
                                                    <RefreshCw size={14} className="animate-spin text-slate-400" />
                                                ) : (
                                                    <select
                                                        value={c.status}
                                                        onChange={e => handleStatusChange(c.id, e.target.value as Status)}
                                                        className={`text-xs font-semibold px-2.5 py-1.5 rounded-full border-0 focus:outline-none focus:ring-2 focus:ring-sky-300 cursor-pointer ${statusColors[c.status]}`}
                                                    >
                                                        {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                                                    </select>
                                                )}
                                            </td>
                                            <td className="px-5 py-4 text-xs text-slate-400 whitespace-nowrap">
                                                {new Date(c.createdAt).toLocaleDateString('en-IN')}
                                            </td>
                                            <td className="px-5 py-4">
                                                <Link href={`/complaints/${c.id}`}
                                                    className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-600 hover:text-sky-700 hover:underline">
                                                    View <ExternalLink size={12} />
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
