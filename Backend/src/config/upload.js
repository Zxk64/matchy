import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../../public/photos'));
    },
    filename: (req, file, cb) => {
    const userId = req.params.id || 'unknown';
    const uniqueSuffix = Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${userId}-${uniqueSuffix}${ext}`);
    }
});

export const upload = multer({ storage: storage });