import { Response } from 'express';

export const errorResponse = (
    res: Response,
    statusCode: number,
    message: string,
    details?: string
): Response => {
    const body: Record<string, unknown> = { success: false, error: message };
    if (details && process.env.NODE_ENV === 'development') body.details = details;
    return res.status(statusCode).json(body);
};

export const successResponse = (
    res: Response,
    data: unknown,
    statusCode = 200
): Response => res.status(statusCode).json({ success: true, data });
