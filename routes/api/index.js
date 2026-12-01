const router = require('express').Router();
const userRoutes = require('./userRoutes');
const noteRoutes = require('./noteRoutes');

// /api/users and /api/notes
router.use('/users', userRoutes);
router.use('/notes', noteRoutes);

module.exports = router;
