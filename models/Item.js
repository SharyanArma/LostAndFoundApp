const mongoose = require('mongoose');

const ItemSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['Lost', 'Found'], // Ensures value is one of these
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    date: {
        type: Date, // Date lost or found
        required: true
    },
    location: {
        type: String,
        required: true
    },
    image: {
        type: String // URL to the image stored in Cloudinary
    },
    // Reference to the user who posted the item
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    datePosted: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Item', ItemSchema);