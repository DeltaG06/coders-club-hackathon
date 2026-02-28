import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import * as store from '../models/complaintStore';
import * as gemini from '../services/geminiService';
import { buildComplaintPrompt } from '../prompts/complaintPrompt';
import { errorResponse, successResponse } from '../utils/response';
import { Complaint, Status, GeminiClassification } from '../types';

export const getAllComplaints = async (_req: Request, res: Response): Promise<void> => {
    try {
        successResponse(res, await store.getAll());
    } catch (err) {
        errorResponse(res, 500, 'Failed to fetch complaints', (err as Error).message);
    }
};

export const getComplaintById = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string;
        const complaint = await store.getById(id);
        if (!complaint) {
            errorResponse(res, 404, `Complaint '${id}' not found`);
            return;
        }
        successResponse(res, complaint);
    } catch (err) {
        errorResponse(res, 500, 'Failed to fetch complaint', (err as Error).message);
    }
};

export const submitComplaint = async (req: Request, res: Response): Promise<void> => {
    try {
        const { description, location, imageUrl } = req.body as {
            description?: string;
            location?: string;
            imageUrl?: string;
        };

        if (!description || description.trim().length < 10) {
            errorResponse(res, 400, 'description must be at least 10 characters.');
            return;
        }

        const prompt = buildComplaintPrompt(description.trim(), location);

        let classification: GeminiClassification;
        try {
            classification = await gemini.classifyComplaint(prompt);
        } catch (e) {
            console.error('[submitComplaint] Gemini classification failed, falling back:', (e as Error).message);
            // Fallback classification so that complaints still go through if AI is down
            classification = {
                category: 'Other',
                urgency: 'Medium',
                department: 'Urban Development Authority',
                estimatedResolutionDays: 7,
                confidence: 0.3,
            };
        }

        const complaint: Complaint = {
            id: `CMP-${uuidv4().split('-')[0].toUpperCase()}`,
            description: description.trim(),
            location: location ?? null,
            imageUrl: imageUrl ?? null,
            category: classification.category,
            urgency: classification.urgency,
            department: classification.department,
            estimatedResolution: `${classification.estimatedResolutionDays} day${classification.estimatedResolutionDays > 1 ? 's' : ''}`,
            confidence: parseFloat(classification.confidence.toFixed(2)),
            status: 'Submitted',
            createdAt: new Date().toISOString(),
        };

        await store.create(complaint);

        // Broadcast to admin dashboard in real time
        const io = req.app.get('io');
        if (io) io.emit('complaint:new', complaint);

        successResponse(res, complaint, 201);
    } catch (err) {
        console.error('[submitComplaint]', (err as Error).message);
        errorResponse(res, 500, 'Failed to process complaint.', (err as Error).message);
    }
};

export const updateComplaintStatus = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string;
        const { status } = req.body as { status?: Status };
        const valid: Status[] = ['Submitted', 'In Progress', 'Resolved', 'Rejected'];

        if (!status || !valid.includes(status)) {
            errorResponse(res, 400, `status must be one of: ${valid.join(', ')}`);
            return;
        }

        const updated = await store.updateStatus(id, status);
        if (!updated) {
            errorResponse(res, 404, `Complaint '${id}' not found`);
            return;
        }

        const io = req.app.get('io');
        if (io) io.emit('complaint:updated', updated);

        successResponse(res, updated);
    } catch (err) {
        errorResponse(res, 500, 'Failed to update status', (err as Error).message);
    }
};
