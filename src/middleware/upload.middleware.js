import multer from 'multer';
import { mkdir } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { fileTypeFromFile } from 'file-type';
import { config } from '../config.js';
import { AppError } from '../common/utils/app-error.js';

await mkdir(config.uploadDir, { recursive: true });
const storage = multer.diskStorage({
  destination: (req, file, callback) => callback(null, config.uploadDir),
  filename: (req, file, callback) => callback(null, `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`)
});
const imageUpload = multer({
  storage,
  limits: { fileSize: config.maxUploadBytes, files: 3 },
  fileFilter: (req, file, callback) => {
    if (!file.mimetype.startsWith('image/')) return callback(new AppError(400, 'Only image files are allowed'));
    callback(null, true);
  }
});

function verifyActualImage(req, res, next) {
  const files = Array.isArray(req.files)
    ? req.files
    : [...(req.files?.image || []), ...(req.files?.coverImage || []), ...(req.file ? [req.file] : [])];
  Promise.all(files.map(async (file) => {
    const type = await fileTypeFromFile(file.path);
    if (!type || !['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(type.mime)) {
      throw new AppError(400, 'Uploaded file content is not a supported image');
    }
  })).then(() => next()).catch(next);
}

export const uploadImages = (req, res, next) => imageUpload.fields([
  { name: 'image', maxCount: 1 }, { name: 'coverImage', maxCount: 2 }
])(req, res, (error) => error ? next(error) : verifyActualImage(req, res, next));

const messageUpload = multer({
  storage,
  limits: { fileSize: config.maxUploadBytes, files: 5 },
  fileFilter: (req, file, callback) => {
    if (!file.mimetype.startsWith('image/')) return callback(new AppError(400, 'Only image files are allowed'));
    callback(null, true);
  }
});
export const uploadMessageFiles = (req, res, next) => messageUpload.array('attachments', 5)(
  req, res, (error) => error ? next(error) : verifyActualImage(req, res, next)
);
