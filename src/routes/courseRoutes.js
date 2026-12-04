const router = require('express').Router();
const courseController = require('../controllers/courseController');
const {
  authenticate,
  optionalAuthenticate,
  authorize
} = require('../middlewares/authMiddleware');
const { validateBody } = require('../middlewares/validateMiddleware');
const {
  createCourseSchema,
  updateCourseSchema
} = require('../validators/schemas');

// Catálogo público e detalhes do curso
router.get('/', courseController.listCourses);
router.get('/instructor/mine', authenticate, authorize('instructor'), courseController.listInstructorCourses);
router.get('/student/mine', authenticate, authorize('student'), courseController.listStudentCourses);
router.get('/:courseId', optionalAuthenticate, courseController.getCourseDetails);

// Gestão de cursos pelo instrutor
router.post(
  '/',
  authenticate,
  authorize('instructor'),
  validateBody(createCourseSchema),
  courseController.createCourse
);
router.patch(
  '/:courseId',
  authenticate,
  authorize('instructor'),
  validateBody(updateCourseSchema),
  courseController.updateCourse
);
router.delete('/:courseId', authenticate, authorize('instructor'), courseController.deleteCourse);

// Matrícula do aluno
router.post('/:courseId/enroll', authenticate, authorize('student'), courseController.enrollInCourse);

module.exports = router;
