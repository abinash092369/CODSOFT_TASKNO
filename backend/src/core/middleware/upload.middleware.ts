import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { Request } from 'express';
import fs from 'fs';
import path from 'path';
import logger from '../logger/logger';

// Check Cloudinary config
const isCloudinaryConfigured =
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET;

let storage: multer.StorageEngine;

if (isCloudinaryConfigured) {
  logger.info('Cloudinary config found. Avatar uploads will go to Cloudinary.');
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });

  // Custom storage wrapper that uploads directly to Cloudinary via memory storage stream
  // or a simple disk-temp upload. To keep things robust without additional libraries,
  // we upload to temp directory first, then upload that file to Cloudinary, then delete the temp file.
  // This is highly robust and prevents type errors with custom storage libraries.
  const tempDir = path.join(process.cwd(), 'uploads_temp');
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
  }

  storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, tempDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
  });
} else {
  logger.warn('Cloudinary config missing. Falling back to local disk storage uploads in /uploads folder.');
  const localUploadDir = path.join(process.cwd(), 'uploads');
  if (!fs.existsSync(localUploadDir)) {
    fs.mkdirSync(localUploadDir, { recursive: true });
  }

  storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, localUploadDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
  });
}

const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
  if (!allowedTypes.includes(file.mimetype)) {
    return cb(new Error('Only JPEG, JPG, and PNG image files are allowed!') as any);
  }
  cb(null, true);
};

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB limit
  fileFilter
});

// A wrapper middleware to handle Cloudinary upload and cleanup temp file if needed
export const avatarUploadMiddleware = [
  upload.single('avatar'),
  async (req: any, res: any, next: any) => {
    if (!req.file) {
      return next();
    }

    if (isCloudinaryConfigured) {
      try {
        const uploadResult = await cloudinary.uploader.upload(req.file.path, {
          folder: 'novacart_avatars',
          transformation: [{ width: 300, height: 300, crop: 'limit' }]
        });
        
        // Clean up temp file
        fs.unlinkSync(req.file.path);
        
        // Replace file path with Cloudinary secure URL
        req.file.path = uploadResult.secure_url;
      } catch (err: any) {
        logger.error(`Failed to upload to Cloudinary: ${err.message}`);
        // Cleanup temp file in case of failure
        if (fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }
        return next(err);
      }
    } else {
      // Local file mapping: return a relative path that can be served by express
      // e.g. /uploads/filename.jpg
      const filename = path.basename(req.file.path);
      req.file.path = `/uploads/${filename}`;
    }
    next();
  }
];
