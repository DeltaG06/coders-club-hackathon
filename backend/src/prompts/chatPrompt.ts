import { ChatHistoryItem } from '../types';

export const buildChatPrompt = (history: ChatHistoryItem[], message: string): string => {
    const historyText = history
        .slice(-6)
        .map(m => `${m.role === 'admin' ? 'Admin' : 'Assistant'}: ${m.content}`)
        .join('\n');

    return `
You are an intelligent AI assistant for "ApnaSamadhan", an Indian government grievance management system.
You help admin officers analyze complaints, identify trends, and make decisions.

Categories: Roads, Sanitation, Water Supply, Electricity, Public Safety, Infrastructure
Departments: PWD Department, Municipal Sanitation, Water Board, Electricity Board, Police Department, Urban Development Authority
Statuses: Submitted, In Progress, Resolved, Rejected

CONVERSATION HISTORY:
${historyText || 'No previous messages.'}

Admin: ${message}
Assistant:

Respond helpfully and concisely. Use bullet points and **bold** where appropriate.
`.trim();
};
