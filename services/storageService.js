import AWS from 'aws-sdk';
import { v4 as uuidv4 } from 'uuid';

// Configure AWS SDK or MinIO
const s3 = new AWS.S3({
    endpoint: process.env.STORAGE_TYPE === 'minio'
        ? `http://${process.env.MINIO_ENDPOINT}:${process.env.MINIO_PORT}`
        : undefined,
    accessKeyId: process.env.STORAGE_TYPE === 'minio'
        ? process.env.MINIO_ACCESS_KEY
        : process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.STORAGE_TYPE === 'minio'
        ? process.env.MINIO_SECRET_KEY
        : process.env.AWS_SECRET_ACCESS_KEY,
    s3ForcePathStyle: process.env.STORAGE_TYPE === 'minio', // needed for MinIO
    signatureVersion: 'v4',
    region: process.env.AWS_REGION || 'us-east-1',
});

const BUCKET_NAME = process.env.MINIO_BUCKET || process.env.AWS_S3_BUCKET || 'careflow-documents';

// Allowed MIME types
const ALLOWED_MIME_TYPES = [
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png',
];

const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE) || 20 * 1024 * 1024; // 20 MB

class StorageService {
    /**
     * Validate file
     */
    validateFile(file) {
        if (!file) {
            throw new Error('No file provided');
        }

        if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
            throw new Error(`Invalid file type. Allowed types: ${ALLOWED_MIME_TYPES.join(', ')}`);
        }

        if (file.size > MAX_FILE_SIZE) {
            throw new Error(`File size exceeds maximum allowed size of ${MAX_FILE_SIZE / (1024 * 1024)} MB`);
        }

        return true;
    }

    /**
     * Upload file to S3/MinIO
     */
    async uploadFile(file, patientId, category) {
        this.validateFile(file);

        const fileExtension = file.originalname.split('.').pop();
        const fileName = `${uuidv4()}.${fileExtension}`;
        const key = `patients/${patientId}/${category}/${fileName}`;

        const params = {
            Bucket: BUCKET_NAME,
            Key: key,
            Body: file.buffer,
            ContentType: file.mimetype,
            Metadata: {
                originalName: file.originalname,
                patientId: patientId.toString(),
                category,
                uploadedAt: new Date().toISOString(),
            },
        };

        try {
            const result = await s3.upload(params).promise();

            return {
                key: result.Key,
                url: result.Location,
                bucket: BUCKET_NAME,
                fileName,
            };
        } catch (error) {
            console.error('Storage upload error:', error);
            throw new Error('Failed to upload file to storage');
        }
    }

    /**
     * Generate presigned URL for download (expires in 10 minutes)
     */
    async generatePresignedUrl(key, expiresIn = 600) {
        try {
            const params = {
                Bucket: BUCKET_NAME,
                Key: key,
                Expires: expiresIn, // seconds
            };

            const url = await s3.getSignedUrlPromise('getObject', params);
            return url;
        } catch (error) {
            console.error('Presigned URL error:', error);
            throw new Error('Failed to generate download URL');
        }
    }

    /**
     * Delete file from storage
     */
    async deleteFile(key) {
        try {
            const params = {
                Bucket: BUCKET_NAME,
                Key: key,
            };

            await s3.deleteObject(params).promise();
            return true;
        } catch (error) {
            console.error('Storage delete error:', error);
            throw new Error('Failed to delete file from storage');
        }
    }

    /**
     * Check if file exists
     */
    async fileExists(key) {
        try {
            const params = {
                Bucket: BUCKET_NAME,
                Key: key,
            };

            await s3.headObject(params).promise();
            return true;
        } catch (error) {
            if (error.code === 'NotFound') {
                return false;
            }
            throw error;
        }
    }

    /**
     * Get file metadata
     */
    async getFileMetadata(key) {
        try {
            const params = {
                Bucket: BUCKET_NAME,
                Key: key,
            };

            const metadata = await s3.headObject(params).promise();
            return metadata;
        } catch (error) {
            console.error('Get metadata error:', error);
            throw new Error('Failed to get file metadata');
        }
    }
}

export default new StorageService();
