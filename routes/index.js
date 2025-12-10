const express = require('express');
const router = express.Router();

/* GET home page (Requirement 2.e) */
router.get('/', function(req, res, next) {
  res.render('index', { 
    title: 'Lost and Found Tracker',
    // Pass current year to the footer partial (Requirement 2.f)
    currentYear: new Date().getFullYear()
  });
});

module.exports = router;