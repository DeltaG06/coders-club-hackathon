import { Router, Request, Response } from 'express';
import multer from 'multer';
import { uploadImageBuffer } from '../services/cloudinaryService';
import { successResponse, errorResponse } from '../utils/response';

const router = Router();

// Store file in memory (buffer) — no disk writes
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB max
    fileFilter: (_req, file, cb) => {
        if (!file.mimetype.startsWith('image/')) {
            cb(new Error('Only image files are allowed'));
        } else {
            cb(null, true);
        }
    },
});

// POST /api/upload/image
// Accepts: multipart/form-data with field name "image"
// Returns: { imageUrl: "https://res.cloudinary.com/..." }
router.post('/image', upload.single('image'), async (req: Request, res: Response) => {
    try {
        if (!req.file) {
            errorResponse(res, 400, 'No image file provided. Send a file under the field name "image".');
            return;
        }

        const ext = req.file.originalname.split('.').pop() ?? 'jpg';
        const filename = `complaint_${Date.now()}.${ext}`;

        const imageUrl = await uploadImageBuffer(req.file.buffer, filename);
        successResponse(res, { imageUrl });
    } catch (err) {
        console.error('[uploadImage]', (err as Error).message);
        errorResponse(res, 500, 'Image upload failed', (err as Error).message);
    }
});

export default router;
