const express = require('express');
const router = express.Router();
const passport = require('passport');
const User = require('../models/User');

/* GET Registration page (Requirement 3.b) */
router.get('/register', (req, res, next) => {
  res.render('users/register', { title: 'Register' });
});

/* POST Registration handler */
router.post('/register', (req, res, next) => {
    // Call the register method
    User.register(new User({ username: req.body.username, email: req.body.email }), req.body.password, (err, user) => {
        
        if (err) {
            console.error("Registration failed:", err);
            // If an error occurs (like username already exists)
            return res.render('users/register', { 
                title: 'Register', 
                message: "Registration failed. Username may be taken." // Display this message in register.hbs
            });
        }
        
        // If registration succeeds, log the user in immediately
        req.login(user, (err) => {
            if (err) {
                console.error("Auto-Login failed:", err);
                return next(err);
            }
            
            // Success: Redirect to a protected page (like the items list)
            res.redirect('/items/public'); 
        });
    });
});

/* GET Login page (Requirement 3.c) */
router.get('/login', (req, res, next) => {
  res.render('users/login', { title: 'Login' });
});

/* POST Login handler (Local Strategy) (Requirement 3.c) */
router.post('/login', passport.authenticate('local', {
    failureRedirect: '/users/login',
    failureMessage: true 
}), (req, res, next) => {
    // Success redirect
    res.redirect('/items/public');
});

/* GitHub OAuth Strategy (Requirement 3.c) */
router.get('/github', passport.authenticate('github', { scope: ['user:email'] }));

/* GitHub Callback (Requirement 3.c) */
router.get('/github/callback', passport.authenticate('github', {
    failureRedirect: '/users/login'
}), (req, res) => {
    res.redirect('/items/public');
});

/* GET Logout */
router.get('/logout', (req, res, next) => {
    req.logout((err) => {
        if (err) { return next(err); }
        res.redirect('/');
    });
});

module.exports = router;