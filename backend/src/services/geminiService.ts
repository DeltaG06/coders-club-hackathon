import { GoogleGenerativeAI } from '@google/generative-ai';
import config from '../config';
import { GeminiClassification } from '../types';

const genAI = new GoogleGenerativeAI(config.geminiApiKey);

export const classifyComplaint = async (prompt: string): Promise<GeminiClassification> => {
    // Use a generally available Gemini 1.5 model
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    // Strip accidental markdown fences
    const cleaned = text.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();

    let parsed: GeminiClassification;
    try {
        parsed = JSON.parse(cleaned) as GeminiClassification;
    } catch {
        throw new Error(`Gemini returned invalid JSON: ${cleaned.slice(0, 200)}`);
    }

    const required: (keyof GeminiClassification)[] = [
        'category', 'urgency', 'department', 'estimatedResolutionDays', 'confidence',
    ];
    for (const field of required) {
        if (parsed[field] === undefined || parsed[field] === null) {
            throw new Error(`Missing field in Gemini response: ${field}`);
        }
    }

    return parsed;
};

export const sendChatMessage = async (prompt: string): Promise<string> => {
    // Chat can also use the same fast model
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const result = await model.generateContent(prompt);
    return result.response.text().trim();
};
