import { Request, Response } from 'express';
import * as gemini from '../services/geminiService';
import { buildChatPrompt } from '../prompts/chatPrompt';
import { errorResponse, successResponse } from '../utils/response';
import { ChatHistoryItem } from '../types';

export const sendMessage = async (req: Request, res: Response): Promise<void> => {
    try {
        const { message, history = [] } = req.body as {
            message?: string;
            history?: ChatHistoryItem[];
        };

        if (!message || !message.trim()) {
            errorResponse(res, 400, 'message is required and cannot be empty.');
            return;
        }

        if (message.trim().length > 1000) {
            errorResponse(res, 400, 'message cannot exceed 1000 characters.');
            return;
        }

        const prompt = buildChatPrompt(history, message.trim());
        const reply = await gemini.sendChatMessage(prompt);

        successResponse(res, {
            role: 'assistant' as const,
            content: reply,
            timestamp: new Date().toISOString(),
        });
    } catch (err) {
        console.error('[chat]', (err as Error).message);
        errorResponse(res, 500, 'AI assistant is unavailable.', (err as Error).message);
    }
};
