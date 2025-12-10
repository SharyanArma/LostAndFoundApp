const cloudinary = require('cloudinary').v2;
const multer = require('multer');
const path = require('path');

// Configure Cloudinary (remains the same)
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET 
});

// ----------------------------------------------------
// Multer Disk Storage Configuration (New)
// ----------------------------------------------------

// Use disk storage to save files temporarily. We use the OS temporary directory
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // Use the default temporary directory provided by the OS
        cb(null, path.join(__dirname, '..', 'tmp')); 
    },
    filename: function (req, file, cb) {
        // Create a unique filename based on the current timestamp
        cb(null, Date.now() + '-' + file.originalname);
    }
});

// Configure Multer
const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }
});

module.exports = {
    cloudinary,
    upload // Export the configured Multer middleware
};