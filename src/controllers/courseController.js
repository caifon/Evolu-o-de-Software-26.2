const courseService = require('../services/courseService');
const catchAsync = require('../utils/catchAsync');

const listCourses = catchAsync(async (req, res) => {
  const courses = await courseService.listCourses({
    search: req.query.search,
    topic: req.query.topic
  });
  res.status(200).json({ courses });
});

const getCourseDetails = catchAsync(async (req, res) => {
  const course = await courseService.getCourseDetails(req.params.courseId, req.user || null);
  res.status(200).json({ course });
});

const listInstructorCourses = catchAsync(async (req, res) => {
  const courses = await courseService.getInstructorCourses(req.user.id);
  res.status(200).json({ courses });
});

const listStudentCourses = catchAsync(async (req, res) => {
  const courses = await courseService.getStudentCourses(req.user.id);
  res.status(200).json({ courses });
});

const createCourse = catchAsync(async (req, res) => {
  const course = await courseService.createCourse(req.user.id, req.body);
  res.status(201).json({ course });
});

const updateCourse = catchAsync(async (req, res) => {
  const course = await courseService.updateCourse(req.params.courseId, req.user.id, req.body);
  res.status(200).json({ course });
});

const deleteCourse = catchAsync(async (req, res) => {
  await courseService.deleteCourse(req.params.courseId, req.user.id);
  res.status(204).send();
});

const enrollInCourse = catchAsync(async (req, res) => {
  const course = await courseService.enrollStudent(req.params.courseId, req.user.id);
  res.status(200).json({ course });
});

module.exports = {
  listCourses,
  getCourseDetails,
  listInstructorCourses,
  listStudentCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  enrollInCourse
};
