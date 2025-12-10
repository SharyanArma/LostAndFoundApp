const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const GitHubStrategy = require('passport-github2').Strategy;
const User = require('../models/User');

// --- Local Strategy (Requirement 3.b) ---
passport.use(new LocalStrategy(User.authenticate()));

// --- GitHub Strategy (Requirement 3.c) ---
passport.use(new GitHubStrategy({
    // 1. Read keys from environment
    clientID: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    // 2. Use the live callback URL environment variable
    callbackURL: process.env.GITHUB_CALLBACK_URL // CRITICAL
}, 
async (accessToken, refreshToken, profile, done) => {
    // 3. Verification Callback: Find or Create the user in MongoDB
    try {
        let currentUser = await User.findOne({ githubId: profile.id });
        if (!currentUser) {
            currentUser = new User({
                githubId: profile.id,
                username: profile.username || profile.displayName || profile.id
            });
            await currentUser.save();
        }
        done(null, currentUser);
    } catch (err) {
        done(err);
    }
}));


// Serialization and Deserialization
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

module.exports = passport;
