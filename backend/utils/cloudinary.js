// backend/utils/cloudinary.js
const { v2: cloudinary }     = require('cloudinary');
const { CloudinaryStorage }  = require('multer-storage-cloudinary');
const multer                 = require('multer');

/* --- Config --- */
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,   // dozpkqn52
  api_key:    process.env.CLOUDINARY_API_KEY,      // 974936997788641
  api_secret: process.env.CLOUDINARY_API_SECRET,   // nKlks_nqGwas2ODQjM4VQ_cFpms
});

/* --- Storage --- */
const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'ecommerce-products',
    allowed_formats: ['jpg', 'png', 'jpeg', 'webp'],
    transformation: [{ width: 800, height: 800, crop: 'limit' }],
  },
});

const upload = multer({ storage });

module.exports = { cloudinary, upload };
