export type Urgency = 'Low' | 'Medium' | 'High' | 'Critical';
export type Status = 'Submitted' | 'In Progress' | 'Resolved' | 'Rejected';

export interface Complaint {
    id: string;
    description: string;
    category: string;
    urgency: Urgency;
    department: string;
    estimatedResolution: string;
    confidence: number;
    status: Status;
    createdAt: string;
    location?: string;
    submittedBy?: string;
    imageUrl?: string;
    internalNotes?: string;
}

export interface DashboardStats {
    total: number;
    highUrgency: number;
    resolved: number;
    avgResolutionDays: number;
    byCategory: { category: string; count: number }[];
    byStatus: { status: string; count: number }[];
}

export interface ChatMessage {
    id: string;
    role: 'admin' | 'assistant';
    content: string;
    timestamp: string;
}
