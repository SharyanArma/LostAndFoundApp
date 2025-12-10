require('dotenv').config();

var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

const mongoose = require('mongoose');
const session = require('express-session');
const passport = require('./config/passport');
const exphbs = require('express-handlebars');
const flash = require('connect-flash'); // Added for clarity

// ------------------- Route Handlers -------------------
var itemsRouter = require('./routes/items');
var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');

// ------------------- Mongoose Connection -------------------
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('Could not connect to MongoDB:', err));

var app = express();

// ------------------- VIEW ENGINE SETUP -------------------
const moment = require('moment');

// Configure Handlebars with layout support
app.engine('hbs', exphbs.engine({
    extname: '.hbs',
    defaultLayout: 'layout',
    layoutsDir: path.join(__dirname, 'views/layouts'),
    partialsDir: path.join(__dirname, 'views/partials'),
    helpers: {
        eq: (a, b) => a === b,
        currentYear: () => new Date().getFullYear(),
        formatDate: (date, format) => moment(date).format(format)
    }
}));
app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'views'));

// ------------------- CORE MIDDLEWARE -------------------
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// ------------------- SESSION & PASSPORT SETUP (CRITICAL ORDER) -------------------
// 1. Session Middleware
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false
}));

// 2. Flash Middleware
app.use(flash());

// 3. Passport Middleware - MUST RUN AFTER session()
app.use(passport.initialize());
app.use(passport.session());

// 4. Custom Middleware (Flash and Locals) - MUST RUN AFTER passport.session()
// Makes flash messages and the user object available to ALL templates
app.use((req, res, next) => {
    // Load flash messages
    res.locals.success = req.flash('success');
    res.locals.error = req.flash('error');

    // Load the user object (set by passport.session)
    res.locals.user = req.user;
    next();
});

// ------------------- ROUTES -------------------
app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/items', itemsRouter);

// ------------------- ERROR HANDLERS -------------------
// Catch 404 and forward to error handler
app.use(function (req, res, next) {
    next(createError(404));
});

// Error handler
app.use(function (err, req, res, next) {
    // set locals, only providing error in development
    res.locals.message = err.message;
    res.locals.error = req.app.get('env') === 'development' ? err : {};

    // render the error page
    res.status(err.status || 500);
    res.render('error');
});

module.exports = app;