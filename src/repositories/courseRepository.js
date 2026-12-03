const Course = require('../models/Course');

const INSTRUCTOR_FIELDS = 'username firstName lastName';

/**
 * Ajusta os metacaracteres para que a entrada do usuário seja sempre comparada de forma literal.
 * @param {string} value
 */
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Monta uma regex literal que ignora maiúsculas e minúsculas a partir de um valor da query string.
 * @param {unknown} value
 * @returns {RegExp|null}
 */
function toSearchRegex(value) {
  if (typeof value !== 'string' || !value.trim()) {
    return null;
  }
  return new RegExp(escapeRegex(value.trim()), 'i');
}

/**
 * Lista os cursos do mais recente para o mais antigo, com filtro opcional por busca textual ou tópico.
 * @param {{ search?: string, topic?: string }} [filters]
 */
function findAll(filters = {}) {
  const query = {};
  const topicRegex = toSearchRegex(filters.topic);
  if (topicRegex) {
    query.topic = topicRegex;
  }
  const searchRegex = toSearchRegex(filters.search);
  if (searchRegex) {
    query.$or = [{ title: searchRegex }, { description: searchRegex }, { topic: searchRegex }];
  }

  return Course.find(query)
    .populate('instructor', INSTRUCTOR_FIELDS)
    .sort({ createdAt: -1 });
}

/**
 * Busca um curso pelo ID, com os dados do instrutor populados.
 * @param {string} id
 */
function findById(id) {
  return Course.findById(id).populate('instructor', INSTRUCTOR_FIELDS);
}

/**
 * Lista todos os cursos criados por um determinado instrutor.
 * @param {string} instructorId
 */
function findByInstructor(instructorId) {
  return Course.find({ instructor: instructorId })
    .populate('instructor', INSTRUCTOR_FIELDS)
    .sort({ createdAt: -1 });
}

/**
 * Lista todos os cursos em que um aluno está matriculado.
 * @param {string} studentId
 */
function findByStudent(studentId) {
  return Course.find({ students: studentId })
    .populate('instructor', INSTRUCTOR_FIELDS)
    .sort({ createdAt: -1 });
}

/**
 * Cria um novo documento de curso.
 * @param {object} data
 */
function createCourse(data) {
  return Course.create(data);
}

/**
 * Atualiza os campos de um curso pelo ID.
 * @param {string} id
 * @param {object} updates
 */
function updateCourseById(id, updates) {
  return Course.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true })
    .populate('instructor', INSTRUCTOR_FIELDS);
}

/**
 * Remove um curso pelo ID.
 * @param {string} id
 */
function deleteCourseById(id) {
  return Course.findByIdAndDelete(id);
}

/**
 * Adiciona o ID de um aluno ao curso de forma idempotente ($addToSet impede matrícula duplicada).
 * @param {string} courseId
 * @param {string} studentId
 */
function addStudent(courseId, studentId) {
  return Course.findByIdAndUpdate(
    courseId,
    { $addToSet: { students: studentId } },
    { new: true }
  ).populate('instructor', INSTRUCTOR_FIELDS);
}

/**
 * Adiciona uma nova aula (subdocumento) ao curso.
 * @param {string} courseId
 * @param {object} lessonData
 */
function addLesson(courseId, lessonData) {
  return Course.findByIdAndUpdate(
    courseId,
    { $push: { lessons: lessonData } },
    { new: true, runValidators: true }
  ).populate('instructor', INSTRUCTOR_FIELDS);
}

module.exports = {
  findAll,
  findById,
  findByInstructor,
  findByStudent,
  createCourse,
  updateCourseById,
  deleteCourseById,
  addStudent,
  addLesson
};
