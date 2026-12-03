const router = require('express').Router();
const authRoutes = require('./authRoutes');
const courseRoutes = require('./courseRoutes');

router.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', service: 'e-learn-api', version: '2.0.0' });
});

router.use('/auth', authRoutes);
router.use('/courses', courseRoutes);

module.exports = router;
