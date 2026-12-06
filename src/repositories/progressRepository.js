const Progress = require('../models/Progress');

/**
 * Finds progress record for a specific student and course.
 * @param {string} studentId
 * @param {string} courseId
 */
function findByStudentAndCourse(studentId, courseId) {
  return Progress.findOne({ student: studentId, course: courseId });
}

/**
 * Lists all progress records for a given student.
 * @param {string} studentId
 */
function findAllByStudent(studentId) {
  return Progress.find({ student: studentId });
}

/**
 * Marks a lesson as completed idempotently and updates lastLessonId.
 * @param {string} studentId
 * @param {string} courseId
 * @param {string} lessonId
 */
function markLessonCompleted(studentId, courseId, lessonId) {
  return Progress.findOneAndUpdate(
    { student: studentId, course: courseId },
    {
      $addToSet: { completedLessonIds: lessonId },
      $set: { lastLessonId: lessonId }
    },
    { upsert: true, new: true }
  );
}

module.exports = {
  findByStudentAndCourse,
  findAllByStudent,
  markLessonCompleted
};


