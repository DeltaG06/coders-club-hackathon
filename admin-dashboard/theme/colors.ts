export const colors = {
    primary: '#1B3A6B',
    primaryLight: '#2A52A0',
    primaryLighter: '#EEF2FF',
    accent: '#0EA5E9',
    accentLight: '#E0F2FE',
    surface: '#F8FAFC',
    border: '#E2E8F0',
    text: '#0F172A',
    textSecondary: '#64748B',
    textMuted: '#94A3B8',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
    critical: '#7C3AED',
    white: '#FFFFFF',
} as const;

export const urgencyColors: Record<string, string> = {
    Low: 'bg-emerald-100 text-emerald-700',
    Medium: 'bg-amber-100 text-amber-700',
    High: 'bg-orange-100 text-orange-700',
    Critical: 'bg-red-100 text-red-700',
};

export const statusColors: Record<string, string> = {
    Submitted: 'bg-blue-100 text-blue-700',
    'In Progress': 'bg-amber-100 text-amber-700',
    Resolved: 'bg-emerald-100 text-emerald-700',
    Rejected: 'bg-red-100 text-red-700',
};
