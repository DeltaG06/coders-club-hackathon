import { v2 as cloudinary } from 'cloudinary';

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

if (!cloudName || !apiKey || !apiSecret) {
    console.warn('⚠️  Cloudinary credentials not set — image uploads will fail.');
}

cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
});

/**
 * Upload a file buffer to Cloudinary.
 * Returns the permanent secure HTTPS URL.
 */
export const uploadImageBuffer = (
    buffer: Buffer,
    filename: string
): Promise<string> =>
    new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: 'apnashehar/complaints',
                public_id: filename,
                resource_type: 'image',
                overwrite: true,
            },
            (error, result) => {
                if (error || !result) return reject(error ?? new Error('Upload failed'));
                resolve(result.secure_url);
            }
        );
        uploadStream.end(buffer);
    });
