// backend/routes/upload.js
const express = require('express');
const { upload } = require('../utils/cloudinary');

const router = express.Router();

// POST /api/upload  (Private → requiere token, pero si prefieres público quita el middleware)
router.post('/', upload.single('image'), (req, res) => {
  // Multer-Cloudinary ya subió la imagen; URL pública queda en req.file.path
  res.json({ url: req.file.path });
});

module.exports = router;
