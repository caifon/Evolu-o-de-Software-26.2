const fs = require('fs');
const path = require('path');
const getEnvConfig = require('../config/env');
const courseRepository = require('../repositories/courseRepository');
const progressRepository = require('../repositories/progressRepository');
const courseService = require('./courseService');
const AppError = require('../utils/AppError');

const MIME_BY_EXT = {
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.ogg': 'video/ogg',
  '.mov': 'video/quicktime'
};

/**
 * Verifies whether a user can access lessons of a course (instructor owner or enrolled student).
 * @param {object} course
 * @param {object} user
 */
function assertCanAccessCourseContent(course, user) {
  const instructorId = course.instructor._id
    ? course.instructor._id.toString()
    : course.instructor.toString();
  const isOwner = instructorId === user.id;
  const isEnrolled = course.students.some((id) => id.toString() === user.id);

  if (!isOwner && !isEnrolled) {
    throw new AppError('Matricule-se no curso para assistir às vídeo-aulas.', 403);
  }
}

/**
 * Resolves a lesson subdocument inside a course or throws 404.
 * @param {object} course
 * @param {string} lessonId
 */
function findLessonOrThrow(course, lessonId) {
  const lesson = course.lessons.id(lessonId);
  if (!lesson) {
    throw new AppError('Aula não encontrada.', 404);
  }
  return lesson;
}

/**
 * Adds a new lesson (video upload, external video URL, or text) to an instructor's course.
 * @param {string} courseId
 * @param {string} instructorId
 * @param {object} data
 * @param {object|undefined} uploadedFile Multer file metadata
 */
async function createLesson(courseId, instructorId, data, uploadedFile) {
  const course = await courseRepository.findById(courseId);
  if (!course) {
    throw new AppError('Curso não encontrado.', 404);
  }
  if (course.instructor._id.toString() !== instructorId) {
    throw new AppError('Você não tem permissão para adicionar aulas neste curso.', 403);
  }

  let videoType = data.videoType || 'text';
  let videoPath = '';
  let videoUrl = data.videoUrl || '';

  if (uploadedFile) {
    videoType = 'upload';
    videoPath = uploadedFile.filename;
  } else if (videoType === 'upload') {
    throw new AppError('Envie um arquivo de vídeo para aulas do tipo upload.', 400);
  } else if (videoType === 'url' && !videoUrl) {
    throw new AppError('Informe a URL do vídeo para aulas do tipo link.', 400);
  }

  const updatedCourse = await courseRepository.addLesson(courseId, {
    number: Number(data.number),
    title: data.title,
    description: data.description || '',
    videoType,
    videoPath,
    videoUrl,
    durationSeconds: Number(data.durationSeconds || 0)
  });

  const createdLesson = updatedCourse.lessons[updatedCourse.lessons.length - 1];
  return {
    course: updatedCourse,
    lesson: createdLesson
  };
}

/**
 * Returns a lesson payload for an enrolled student or the owning instructor.
 * @param {string} courseId
 * @param {string} lessonId
 * @param {object} user
 */
async function getLesson(courseId, lessonId, user) {
  const course = await courseRepository.findById(courseId);
  if (!course) {
    throw new AppError('Curso não encontrado.', 404);
  }
  assertCanAccessCourseContent(course, user);

  const lesson = findLessonOrThrow(course, lessonId);
  const progress = await progressRepository.findByStudentAndCourse(user.id, courseId);

  return {
    courseId: course._id,
    courseTitle: course.title,
    lesson,
    progress: courseService.calculateProgressSummary(course, progress)
  };
}

/**
 * Resolves file metadata and byte range for HTTP 206 video streaming.
 * @param {string} courseId
 * @param {string} lessonId
 * @param {object} user
 * @param {string|undefined} rangeHeader
 */
async function prepareVideoStream(courseId, lessonId, user, rangeHeader) {
  const course = await courseRepository.findById(courseId);
  if (!course) {
    throw new AppError('Curso não encontrado.', 404);
  }
  assertCanAccessCourseContent(course, user);

  const lesson = findLessonOrThrow(course, lessonId);
  if (lesson.videoType !== 'upload' || !lesson.videoPath) {
    throw new AppError('Esta aula não possui vídeo hospedado localmente.', 400);
  }

  const { uploadsDir } = getEnvConfig();
  const safeFilename = path.basename(lesson.videoPath);
  const fullPath = path.join(uploadsDir, safeFilename);

  if (!fs.existsSync(fullPath)) {
    throw new AppError('Arquivo de vídeo não encontrado no servidor.', 404);
  }

  const stat = fs.statSync(fullPath);
  const fileSize = stat.size;
  const ext = path.extname(safeFilename).toLowerCase();
  const contentType = MIME_BY_EXT[ext] || 'video/mp4';

  if (!rangeHeader) {
    return {
      statusCode: 200,
      headers: {
        'Content-Length': fileSize,
        'Content-Type': contentType
      },
      stream: fs.createReadStream(fullPath)
    };
  }

  const parts = rangeHeader.replace(/bytes=/, '').split('-');
  const start = parseInt(parts[0], 10);
  const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

  if (Number.isNaN(start) || start >= fileSize || end >= fileSize || start > end) {
    throw new AppError('Intervalo de bytes inválido.', 416);
  }

  const chunkSize = end - start + 1;
  return {
    statusCode: 206,
    headers: {
      'Content-Range': `bytes ${start}-${end}/${fileSize}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunkSize,
      'Content-Type': contentType
    },
    stream: fs.createReadStream(fullPath, { start, end })
  };
}

/**
 * Marks a lesson as completed by an enrolled student.
 * @param {string} courseId
 * @param {string} lessonId
 * @param {object} user
 */
async function completeLesson(courseId, lessonId, user) {
  const course = await courseRepository.findById(courseId);
  if (!course) {
    throw new AppError('Curso não encontrado.', 404);
  }
  assertCanAccessCourseContent(course, user);
  findLessonOrThrow(course, lessonId);

  const record = await progressRepository.markLessonCompleted(user.id, courseId, lessonId);
  return courseService.calculateProgressSummary(course, record);
}

module.exports = {
  createLesson,
  getLesson,
  prepareVideoStream,
  completeLesson
};


