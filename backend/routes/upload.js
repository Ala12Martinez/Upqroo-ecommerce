// backend/routes/upload.js
const express  = require('express');
const multer   = require('multer');
const { v4: uuid } = require('uuid');
const cloudinary = require('cloudinary').v2;
const path     = require('path');
const router   = express.Router();

/* ─── Config Cloudinary (usa LO MISMO que tu .env) ─── */
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/* ─── Multer en memoria ─── */
const storage = multer.memoryStorage();
const upload  = multer({ storage });

/* =====================================================
   POST /api/upload
   Body: form-data  file=<binary>
   Devuelve: { url }
   ===================================================== */
router.post('/', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file' });

  const ext  = path.extname(req.file.originalname).toLowerCase();
  const isVideo = ext === '.mp4' || req.file.mimetype.startsWith('video');

  try {
    const result = await cloudinary.uploader.upload_stream(
      {
        resource_type: isVideo ? 'video' : 'image',
        folder: isVideo ? 'ecommerce-videos' : 'ecommerce-images',
        public_id: uuid(),
      },
      (err, data) => {
        if (err) return res.status(500).json({ message: err.message });
        return res.json({ url: data.secure_url });
      }
    );

    // Escribe en el stream
    result.end(req.file.buffer);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
