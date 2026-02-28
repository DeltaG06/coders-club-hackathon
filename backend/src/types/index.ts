export type Urgency = 'Low' | 'Medium' | 'High' | 'Critical';
export type Status = 'Submitted' | 'In Progress' | 'Resolved' | 'Rejected';

export type Category =
    | 'Roads'
    | 'Sanitation'
    | 'Water Supply'
    | 'Electricity'
    | 'Public Safety'
    | 'Infrastructure'
    | 'Other';

export type Department =
    | 'PWD Department'
    | 'Municipal Sanitation'
    | 'Water Board'
    | 'Electricity Board'
    | 'Police Department'
    | 'Urban Development Authority';

export interface Complaint {
    id: string;
    description: string;
    location: string | null;
    imageUrl: string | null;
    category: Category;
    urgency: Urgency;
    department: Department;
    estimatedResolution: string;
    confidence: number;
    status: Status;
    createdAt: string;
}

export interface GeminiClassification {
    category: Category;
    urgency: Urgency;
    department: Department;
    estimatedResolutionDays: number;
    confidence: number;
}

export interface ChatHistoryItem {
    role: 'admin' | 'assistant';
    content: string;
}
