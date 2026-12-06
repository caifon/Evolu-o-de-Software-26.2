const lessonService = require('../services/lessonService');
const catchAsync = require('../utils/catchAsync');

const createLesson = catchAsync(async (req, res) => {
  const result = await lessonService.createLesson(
    req.params.courseId,
    req.user.id,
    req.body,
    req.file
  );
  res.status(201).json(result);
});

const getLesson = catchAsync(async (req, res) => {
  const payload = await lessonService.getLesson(
    req.params.courseId,
    req.params.lessonId,
    req.user
  );
  res.status(200).json(payload);
});

const streamLessonVideo = catchAsync(async (req, res) => {
  const { statusCode, headers, stream } = await lessonService.prepareVideoStream(
    req.params.courseId,
    req.params.lessonId,
    req.user,
    req.headers.range
  );
  res.writeHead(statusCode, headers);
  stream.pipe(res);
});

const completeLesson = catchAsync(async (req, res) => {
  const progress = await lessonService.completeLesson(
    req.params.courseId,
    req.params.lessonId,
    req.user
  );
  res.status(200).json({ progress });
});

module.exports = {
  createLesson,
  getLesson,
  streamLessonVideo,
  completeLesson
};


