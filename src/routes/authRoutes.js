const router = require('express').Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middlewares/authMiddleware');
const { validateBody } = require('../middlewares/validateMiddleware');
const { signupSchema, loginSchema, updateProfileSchema } = require('../validators/schemas');

router.post('/signup', validateBody(signupSchema), authController.signup);
router.post('/login', validateBody(loginSchema), authController.login);
router.get('/me', authenticate, authController.getMe);
router.patch('/me', authenticate, validateBody(updateProfileSchema), authController.updateMe);

module.exports = router;
