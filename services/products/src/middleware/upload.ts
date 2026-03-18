import multer from 'multer';
import { ValidationError } from '@kenya-ecommerce/shared';

const storage = multer.memoryStorage();

const fileFilter = (req: any, file: any, cb: any) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  
  if (!allowedTypes.includes(file.mimetype)) {
    cb(new ValidationError('Only JPEG, PNG, and WebP images are allowed'), false);
    return;
  }
  
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
});

export const uploadImages = upload.array('images', 10);
