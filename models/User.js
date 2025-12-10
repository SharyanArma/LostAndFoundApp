const mongoose = require('mongoose');
// 1. Imports the plugin function
const plm = require('passport-local-mongoose');

const UserSchema = new mongoose.Schema({
    // PLM automatically adds 'username' and 'hash'/'salt' fields.
    
    // Field for GitHub Strategy (Requirement 3.c)
    githubId: { type: String, unique: true, sparse: true }, // Added unique/sparse for safety
    
    // Add email field for better user tracking
    email: { type: String, trim: true, lowercase: true } 
});

// 2. Applies the plugin function to the schema
UserSchema.plugin(plm.default || plm);

module.exports = mongoose.model('User', UserSchema);