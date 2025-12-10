const express = require('express');
const router = express.Router();
const moment = require('moment');
const fs = require('fs/promises'); // For deleting temporary local files
const Item = require('../models/Item');
const { upload, cloudinary } = require('../config/cloudinary'); // Import 'upload' (Multer) and 'cloudinary' (Client)

// Middleware to check if user is logged in (Requirement 4.b)
function isLoggedIn(req, res, next) {
    if (req.isAuthenticated()) {
        return next();
    }
    // Store original URL to redirect back after login
    req.session.returnTo = req.originalUrl;
    // req.flash('error', 'You must be logged in to access this page.');
    res.redirect('/users/login');
}

// Middleware to check if user owns the item (Authorization)
async function isOwner(req, res, next) {
    const item = await Item.findById(req.params.id);
    // Use .equals() for comparison as owner is an ObjectId
    if (item && item.owner.equals(req.user._id)) { 
        return next();
    }
    res.redirect('/items/public'); 
}

// Helper function to extract Cloudinary Public ID
function getPublicIdFromUrl(url) {
    if (!url) return null;
    const parts = url.split('/');
    const filenameWithExt = parts[parts.length - 1];
    const folder = parts[parts.length - 2];
    const publicId = `${folder}/${filenameWithExt.split('.')[0]}`;
    return publicId;
}

/* -------------------------------------------------------------------
 * PUBLIC ROUTES 
 * ------------------------------------------------------------------- */

/* GET Public Read-Only List (Requirement 3.a) */
router.get('/public', async (req, res, next) => {
    try {
        const items = await Item.find().sort({ datePosted: -1 });
        res.render('items/public-list', { 
            title: 'Browse All Items', 
            items: items 
        });
    } catch (err) {
        console.error(err);
        res.render('items/public-list', { title: 'Browse All Items', items: [] });
    }
});

/* -------------------------------------------------------------------
 * CRUD OPERATIONS 
 * ------------------------------------------------------------------- */

/* GET Add Item Form (Requirement 4.b) */
router.get('/add', isLoggedIn, (req, res, next) => {
    res.render('items/add', { title: 'Post a New Item' });
});

/* POST Add Item Handler (CRUD Create, Requirement 4.b, 5.a.ii) */
router.post('/add', isLoggedIn, upload.single('image'), async (req, res, next) => {
    let cloudinaryResult = null;
    // Get the path where Multer saved the file (if one was uploaded)
    const tempFilePath = req.file ? req.file.path : null; 

    try {
        if (tempFilePath) {
            // Manual upload to Cloudinary using the temporary file path
            cloudinaryResult = await cloudinary.uploader.upload(tempFilePath, {
                folder: "lostandfound_tracker", 
                resource_type: "auto"
            });
            // CRITICAL: Delete the temporary file from the server
            await fs.unlink(tempFilePath); 
        }

        const newItem = new Item({
            type: req.body.type,
            name: req.body.name,
            description: req.body.description,
            date: req.body.date,
            location: req.body.location,
            owner: req.user._id, 
            image: { // Storing image as an object for better management
                url: cloudinaryResult ? cloudinaryResult.secure_url : null,
                filename: cloudinaryResult ? cloudinaryResult.public_id : null
            }
        });
        
        await newItem.save();
        res.redirect('/items/my-posts'); // Redirect to user's posts or public list

    } catch (err) {
        console.error("Item Post Error:", err);
        // CRITICAL: Ensure temp file is deleted even on failure
        if (tempFilePath) {
            try { await fs.unlink(tempFilePath); } catch (unlinkError) {}
        }
        res.render('items/add', { title: 'Post a New Item', error: 'Failed to post item.' });
    }
});

/* GET Edit Item Form (CRUD Update - Read, Requirement 4.b) */
router.get('/edit/:id', isLoggedIn, isOwner, async (req, res, next) => {
    try {
        const item = await Item.findById(req.params.id);
        if (!item) { return res.redirect('/items/public'); }
        
        res.render('items/edit', { 
            title: `Edit ${item.name}`,
            item: {
                ...item.toObject(),
                date: moment(item.date).format('YYYY-MM-DD') 
            }
        });
    } catch (err) {
        console.error(err);
        res.redirect('/items/public');
    }
});

/* POST Edit Item Handler (CRUD Update - Write, Requirement 4.b) */
router.post('/edit/:id', isLoggedIn, isOwner, upload.single('image'), async (req, res, next) => {
    let cloudinaryResult = null;
    const tempFilePath = req.file ? req.file.path : null;
    
    try {
        const item = await Item.findById(req.params.id);

        if (tempFilePath) {
            // 1. Delete Old Image from Cloudinary
            if (item.image && item.image.filename) {
                await cloudinary.uploader.destroy(item.image.filename);
            }
            
            // 2. Upload New Image
            cloudinaryResult = await cloudinary.uploader.upload(tempFilePath, {
                folder: "lostandfound_tracker",
                resource_type: "auto"
            });
            // 3. Delete Temporary File
            await fs.unlink(tempFilePath); 
        }

        const updateData = {
            type: req.body.type,
            name: req.body.name,
            description: req.body.description,
            date: req.body.date,
            location: req.body.location,
            // Only update image property if a new file was uploaded
            ...(cloudinaryResult && { image: {
                url: cloudinaryResult.secure_url,
                filename: cloudinaryResult.public_id
            }})
        };

        await Item.findByIdAndUpdate(req.params.id, updateData);
        // req.flash('success', 'Item successfully updated!');
        res.redirect('/items/public');
    } catch (err) {
        console.error("Item Edit Error:", err);
        // CRITICAL: Ensure temp file is deleted even on failure
        if (tempFilePath) {
            try { await fs.unlink(tempFilePath); } catch (unlinkError) {}
        }
        // req.flash('error', 'Failed to update item.');
        res.redirect(`/items/edit/${req.params.id}`); 
    }
});

/* GET Delete Item Handler (CRUD Delete, Requirement 4.c) */
router.get('/delete/:id', isLoggedIn, isOwner, async (req, res, next) => {
    try {
        const item = await Item.findByIdAndDelete(req.params.id);

        // Delete image from Cloudinary
        if (item && item.image && item.image.filename) {
            await cloudinary.uploader.destroy(item.image.filename);
        }
        
        // req.flash('success', 'Item successfully deleted.');
        res.redirect('/items/my-posts'); 
    } catch (err) {
        console.error(err);
        // req.flash('error', 'Failed to delete item.');
        res.redirect('/items/public');
    }
});

/* -------------------------------------------------------------------
 * USER SPECIFIC ROUTES 
 * ------------------------------------------------------------------- */

/* GET Private My Posts List */
router.get('/my-posts', isLoggedIn, async (req, res, next) => {
    try {
        const items = await Item.find({ owner: req.user._id }).sort({ datePosted: -1 });

        res.render('items/my-posts', {
            title: 'My Posted Items',
            items: items
        });
    } catch (err) {
        console.error(err);
        res.render('items/my-posts', { title: 'My Posted Items', items: [], error: 'Could not fetch your posts.' });
    }
});

module.exports = router;