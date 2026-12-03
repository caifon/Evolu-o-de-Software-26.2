const courseRepository = require('../repositories/courseRepository');
const AppError = require('../utils/AppError');

/**
 * Calcula um resumo básico de progresso até o módulo de acompanhamento de progresso ser integrado.
 * @param {object} course
 */
function calculateProgressSummary(course) {
  const totalLessons = course.lessons ? course.lessons.length : 0;
  return {
    totalLessons,
    completedCount: 0,
    percentage: 0,
    completedLessonIds: [],
    lastLessonId: null
  };
}

/**
 * Indica se o usuário é o instrutor dono do curso.
 * @param {{ instructor?: { _id: object } | null }} course
 * @param {string} userId
 */
function isCourseOwner(course, userId) {
  return Boolean(course.instructor) && course.instructor._id.toString() === userId;
}

/**
 * Lista os cursos públicos, com filtro opcional por tópico e busca textual.
 * @param {{ search?: string, topic?: string }} filters
 */
async function listCourses(filters) {
  const courses = await courseRepository.findAll(filters);
  return courses.map((course) => {
    const obj = course.toObject();
    return {
      ...obj,
      lessonCount: obj.lessons.length,
      studentCount: obj.students.length
    };
  });
}

/**
 * Busca os detalhes completos do curso e, opcionalmente, os metadados de matrícula do aluno.
 * @param {string} courseId
 * @param {object|null} currentUser
 */
async function getCourseDetails(courseId, currentUser = null) {
  const course = await courseRepository.findById(courseId);
  if (!course) {
    throw new AppError('Curso não encontrado.', 404);
  }

  const obj = course.toObject();
  obj.lessons.sort((a, b) => a.number - b.number);

  const isEnrolled = currentUser
    ? obj.students.some((studentId) => studentId.toString() === currentUser.id)
    : false;
  const isOwner = currentUser ? isCourseOwner(obj, currentUser.id) : false;

  const progress = currentUser && isEnrolled ? calculateProgressSummary(obj) : null;

  return {
    ...obj,
    isEnrolled,
    isOwner,
    progress
  };
}

/**
 * Lista os cursos de um instrutor.
 * @param {string} instructorId
 */
async function getInstructorCourses(instructorId) {
  return courseRepository.findByInstructor(instructorId);
}

/**
 * Lista os cursos em que um aluno está matriculado.
 * @param {string} studentId
 */
async function getStudentCourses(studentId) {
  const courses = await courseRepository.findByStudent(studentId);
  return courses.map((course) => {
    const obj = course.toObject();
    return {
      ...obj,
      progress: calculateProgressSummary(obj)
    };
  });
}

/**
 * Cria um novo curso pertencente ao instrutor autenticado.
 * @param {string} instructorId
 * @param {{ title: string, topic: string, description: string }} data
 */
async function createCourse(instructorId, data) {
  const course = await courseRepository.createCourse({
    title: data.title,
    topic: data.topic,
    description: data.description,
    instructor: instructorId
  });
  return courseRepository.findById(course._id);
}

/**
 * Atualiza um curso após verificar a posse do instrutor.
 * @param {string} courseId
 * @param {string} instructorId
 * @param {{ title?: string, topic?: string, description?: string }} updates
 */
async function updateCourse(courseId, instructorId, updates) {
  const course = await courseRepository.findById(courseId);
  if (!course) {
    throw new AppError('Curso não encontrado.', 404);
  }
  if (!isCourseOwner(course, instructorId)) {
    throw new AppError('Você não tem permissão para editar este curso.', 403);
  }

  const updatedCourse = await courseRepository.updateCourseById(courseId, updates);
  if (!updatedCourse) {
    throw new AppError('Curso não encontrado.', 404);
  }
  return updatedCourse;
}

/**
 * Remove um curso após verificar a posse do instrutor.
 * @param {string} courseId
 * @param {string} instructorId
 */
async function deleteCourse(courseId, instructorId) {
  const course = await courseRepository.findById(courseId);
  if (!course) {
    throw new AppError('Curso não encontrado.', 404);
  }
  if (!isCourseOwner(course, instructorId)) {
    throw new AppError('Você não tem permissão para excluir este curso.', 403);
  }

  await courseRepository.deleteCourseById(courseId);
}

/**
 * Matricula o aluno autenticado em um curso (corrige o IDOR e a matrícula duplicada do legado).
 * @param {string} courseId
 * @param {string} studentId
 */
async function enrollStudent(courseId, studentId) {
  const course = await courseRepository.addStudent(courseId, studentId);
  if (!course) {
    throw new AppError('Curso não encontrado.', 404);
  }
  return course;
}

module.exports = {
  calculateProgressSummary,
  listCourses,
  getCourseDetails,
  getInstructorCourses,
  getStudentCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  enrollStudent
};
