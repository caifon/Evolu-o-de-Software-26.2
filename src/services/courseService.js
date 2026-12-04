const courseRepository = require('../repositories/courseRepository');
const progressRepository = require('../repositories/progressRepository');
const AppError = require('../utils/AppError');

/**
 * Calcula o progresso do aluno considerando apenas aulas que ainda pertencem ao curso.
 * @param {object} course
 * @param {object|undefined|null} progress
 */
function calculateProgressSummary(course, progress) {
  const totalLessons = course.lessons ? course.lessons.length : 0;
  const completedIds = progress
    ? progress.completedLessonIds.map((id) => id.toString())
    : [];
  const completedCount = course.lessons
    ? course.lessons.filter((lesson) => completedIds.includes(lesson._id.toString())).length
    : 0;
  const percentage = totalLessons === 0
    ? 0
    : Math.round((completedCount / totalLessons) * 100);

  return {
    totalLessons,
    completedCount,
    percentage,
    completedLessonIds: completedIds,
    lastLessonId: progress?.lastLessonId ? progress.lastLessonId.toString() : null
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
 * Remove a lista de alunos matriculados (IDs) e expõe só a contagem, para não revelar quem está em cada curso.
 * @param {object} obj curso já convertido com toObject()
 */
function toPublicCourse(obj) {
  const { students = [], ...rest } = obj;
  return { ...rest, studentCount: students.length };
}

/**
 * Troca o array de aulas pela contagem, usado nas listagens de cursos.
 * @param {object} obj curso já convertido com toObject()
 */
function withLessonCount(obj) {
  const { lessons = [], ...rest } = obj;
  return { ...rest, lessonCount: lessons.length };
}

/**
 * Lista os cursos públicos, com filtro opcional por tópico e busca textual.
 * @param {{ search?: string, topic?: string }} filters
 */
async function listCourses(filters) {
  const courses = await courseRepository.findAll(filters);
  return courses.map((course) => withLessonCount(toPublicCourse(course.toObject())));
}

/**
 * Busca os detalhes completos do curso (aulas e lessonCount) e, opcionalmente, os metadados de matrícula do aluno.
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

  let progress = null;
  if (currentUser && isEnrolled) {
    const record = await progressRepository.findByStudentAndCourse(currentUser.id, courseId);
    progress = calculateProgressSummary(obj, record);
  }

  return {
    ...toPublicCourse(obj),
    lessonCount: obj.lessons.length,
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
  const courses = await courseRepository.findByInstructor(instructorId);
  return courses.map((course) => withLessonCount(course.toObject()));
}

/**
 * Lista os cursos em que um aluno está matriculado.
 * @param {string} studentId
 */
async function getStudentCourses(studentId) {
  const [courses, progressList] = await Promise.all([
    courseRepository.findByStudent(studentId),
    progressRepository.findAllByStudent(studentId)
  ]);
  const progressByCourse = new Map(
    progressList.map((item) => [item.course.toString(), item])
  );

  return courses.map((course) => {
    const obj = course.toObject();
    const record = progressByCourse.get(obj._id.toString());
    return {
      ...withLessonCount(toPublicCourse(obj)),
      progress: calculateProgressSummary(obj, record)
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
  return toPublicCourse(course.toObject());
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
