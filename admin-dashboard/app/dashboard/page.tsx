'use client';

import { useEffect, useState } from 'react';
import Header from '@/components/Header';
import { getDashboardStats } from '@/services/complaintService';
import { DashboardStats } from '@/types/complaint';
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend
} from 'recharts';
import { FileText, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

const PIE_COLORS = ['#3B82F6', '#F59E0B', '#10B981', '#EF4444'];

function StatCard({
    title, value, icon: Icon, color, subtitle
}: {
    title: string; value: string | number; icon: React.ElementType;
    color: string; subtitle?: string;
}) {
    return (
        <div className="bg-white rounded-xl border border-slate-200 p-6 flex items-start gap-4 shadow-sm hover:shadow-md transition-shadow">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
                <Icon size={22} className="text-white" />
            </div>
            <div className="flex-1">
                <p className="text-slate-500 text-sm font-medium">{title}</p>
                <p className="text-3xl font-bold text-slate-800 mt-1">{value}</p>
                {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
            </div>
        </div>
    );
}

export default function DashboardPage() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getDashboardStats().then(data => {
            setStats(data);
            setLoading(false);
        });
    }, []);

    if (loading) {
        return (
            <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-10 h-10 border-4 border-[#1B3A6B] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                    <p className="text-slate-500 text-sm">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    if (!stats) return null;

    return (
        <div className="flex-1">
            <Header title="Dashboard" subtitle="Overview of all grievances and system metrics" />

            <div className="p-8 space-y-8">
                {/* Stat Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                    <StatCard
                        title="Total Complaints"
                        value={stats.total}
                        icon={FileText}
                        color="bg-[#1B3A6B]"
                        subtitle="All time"
                    />
                    <StatCard
                        title="High / Critical"
                        value={stats.highUrgency}
                        icon={AlertTriangle}
                        color="bg-red-500"
                        subtitle="Need immediate attention"
                    />
                    <StatCard
                        title="Resolved"
                        value={stats.resolved}
                        icon={CheckCircle}
                        color="bg-emerald-500"
                        subtitle={`${Math.round((stats.resolved / stats.total) * 100)}% resolution rate`}
                    />
                    <StatCard
                        title="Avg. Resolution"
                        value={`${stats.avgResolutionDays} days`}
                        icon={Clock}
                        color="bg-sky-500"
                        subtitle="Across all departments"
                    />
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
                    {/* Bar Chart — By Category */}
                    <div className="xl:col-span-3 bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                        <h2 className="text-sm font-semibold text-slate-700 mb-1">Complaints by Category</h2>
                        <p className="text-xs text-slate-400 mb-5">Distribution across civic departments</p>
                        <ResponsiveContainer width="100%" height={240}>
                            <BarChart data={stats.byCategory} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                                <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#94A3B8' }} />
                                <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} />
                                <Tooltip
                                    contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
                                    cursor={{ fill: '#F1F5F9' }}
                                />
                                <Bar dataKey="count" fill="#1B3A6B" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Pie Chart — By Status */}
                    <div className="xl:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                        <h2 className="text-sm font-semibold text-slate-700 mb-1">Complaints by Status</h2>
                        <p className="text-xs text-slate-400 mb-2">Current resolution pipeline</p>
                        <ResponsiveContainer width="100%" height={240}>
                            <PieChart>
                                <Pie
                                    data={stats.byStatus}
                                    dataKey="count"
                                    nameKey="status"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={85}
                                    innerRadius={52}
                                    paddingAngle={3}
                                >
                                    {stats.byStatus.map((_, i) => (
                                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                                    ))}
                                </Pie>
                                <Legend
                                    formatter={(value) => <span style={{ fontSize: 11, color: '#64748B' }}>{value}</span>}
                                />
                                <Tooltip
                                    contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Quick Summary */}
                <div className="bg-gradient-to-r from-[#1B3A6B] to-[#2A52A0] rounded-xl p-6 text-white">
                    <h2 className="font-semibold text-lg mb-1">System Summary</h2>
                    <p className="text-blue-200 text-sm mb-4">As of today — ApnaSamadhan Grievance Portal</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                            { label: 'Departments Active', value: '6' },
                            { label: 'Avg Confidence Score', value: '91%' },
                            { label: 'Pending Review', value: `${stats.total - stats.resolved}` },
                            { label: 'AI Categorized', value: `${stats.total}` },
                        ].map(({ label, value }) => (
                            <div key={label} className="bg-white/10 rounded-lg p-3">
                                <p className="text-2xl font-bold">{value}</p>
                                <p className="text-blue-200 text-xs mt-1">{label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
