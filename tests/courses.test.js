const request = require('supertest');
const { setupTestApp, clearCollections, teardownTestApp } = require('./setup');
const User = require('../src/models/User');

let app;

beforeAll(async () => {
  app = await setupTestApp();
}, 30000);

afterEach(async () => {
  await clearCollections();
});

afterAll(async () => {
  await teardownTestApp();
});

async function createAccount(username, role) {
  const res = await request(app).post('/api/v1/auth/signup').send({
    username,
    email: `${username}@elearn.edu.br`,
    password: 'Password123!',
    firstName: username,
    lastName: 'Teste',
    role
  });
  return res.body;
}

// Cria um curso válido em nome do instrutor do token e devolve o ID.
async function createCourse(token, overrides = {}) {
  const res = await request(app)
    .post('/api/v1/courses')
    .set('Authorization', `Bearer ${token}`)
    .send({
      title: 'Curso de Teste',
      topic: 'Backend',
      description: 'Descrição suficiente para passar na validação.',
      ...overrides
    });
  return res.body.course._id;
}

describe('API /api/v1/courses (RBAC, Posse e Matrícula)', () => {
  test('Somente instrutores podem criar cursos e apenas o dono pode editar/excluir', async () => {
    const instr1 = await createAccount('instrutor_1', 'instructor');
    const instr2 = await createAccount('instrutor_2', 'instructor');
    const student = await createAccount('aluno_1', 'student');

    const studentCreate = await request(app)
      .post('/api/v1/courses')
      .set('Authorization', `Bearer ${student.token}`)
      .send({
        title: 'Curso Não Autorizado',
        topic: 'Testes',
        description: 'Aluno não deve conseguir criar curso.'
      });
    expect(studentCreate.status).toBe(403);

    const createRes = await request(app)
      .post('/api/v1/courses')
      .set('Authorization', `Bearer ${instr1.token}`)
      .send({
        title: 'Arquitetura Node.js',
        topic: 'Backend',
        description: 'Refatoração de sistemas legados com testes automatizados.'
      });
    expect(createRes.status).toBe(201);
    const courseId = createRes.body.course._id;

    const foreignEdit = await request(app)
      .patch(`/api/v1/courses/${courseId}`)
      .set('Authorization', `Bearer ${instr2.token}`)
      .send({ title: 'Tentativa de Invasão' });
    expect(foreignEdit.status).toBe(403);

    const ownerEdit = await request(app)
      .patch(`/api/v1/courses/${courseId}`)
      .set('Authorization', `Bearer ${instr1.token}`)
      .send({ title: 'Arquitetura Node.js Moderna' });
    expect(ownerEdit.status).toBe(200);
    expect(ownerEdit.body.course.title).toBe('Arquitetura Node.js Moderna');

    const listRes = await request(app).get('/api/v1/courses?search=Moderna');
    expect(listRes.status).toBe(200);
    expect(listRes.body.courses).toHaveLength(1);
  });

  test('Matrícula é idempotente e vinculada estritamente ao usuário autenticado', async () => {
    const instr = await createAccount('instrutor_a', 'instructor');
    const student = await createAccount('aluno_a', 'student');

    const courseRes = await request(app)
      .post('/api/v1/courses')
      .set('Authorization', `Bearer ${instr.token}`)
      .send({
        title: 'React na Prática',
        topic: 'Frontend',
        description: 'SPA consumindo API REST em Node.js.'
      });
    const courseId = courseRes.body.course._id;

    const enroll1 = await request(app)
      .post(`/api/v1/courses/${courseId}/enroll`)
      .set('Authorization', `Bearer ${student.token}`);
    expect(enroll1.status).toBe(200);
    expect(enroll1.body.course.studentCount).toBe(1);
    expect(enroll1.body.course.students).toBeUndefined();

    const enroll2 = await request(app)
      .post(`/api/v1/courses/${courseId}/enroll`)
      .set('Authorization', `Bearer ${student.token}`);
    expect(enroll2.status).toBe(200);
    expect(enroll2.body.course.studentCount).toBe(1);

    const anonymousDetails = await request(app).get(`/api/v1/courses/${courseId}`);
    expect(anonymousDetails.body.course.students).toBeUndefined();
    expect(anonymousDetails.body.course.studentCount).toBe(1);

    const catalog = await request(app).get('/api/v1/courses');
    expect(catalog.body.courses[0].students).toBeUndefined();
    expect(catalog.body.courses[0].studentCount).toBe(1);

    const myCourses = await request(app)
      .get('/api/v1/courses/student/mine')
      .set('Authorization', `Bearer ${student.token}`);
    expect(myCourses.status).toBe(200);
    expect(myCourses.body.courses).toHaveLength(1);
    expect(myCourses.body.courses[0].progress.percentage).toBe(0);
    expect(myCourses.body.courses[0].students).toBeUndefined();
  });

  test('Listagens trazem só lessonCount; o detalhe traz as aulas e lessonCount', async () => {
    const instr = await createAccount('instrutor_l', 'instructor');
    const student = await createAccount('aluno_l', 'student');
    const courseId = await createCourse(instr.token);
    await request(app)
      .post(`/api/v1/courses/${courseId}/enroll`)
      .set('Authorization', `Bearer ${student.token}`);

    const listings = [
      await request(app).get('/api/v1/courses'),
      await request(app)
        .get('/api/v1/courses/instructor/mine')
        .set('Authorization', `Bearer ${instr.token}`),
      await request(app)
        .get('/api/v1/courses/student/mine')
        .set('Authorization', `Bearer ${student.token}`)
    ];
    for (const res of listings) {
      expect(res.status).toBe(200);
      expect(res.body.courses[0].lessons).toBeUndefined();
      expect(res.body.courses[0].lessonCount).toBe(0);
    }

    const details = await request(app).get(`/api/v1/courses/${courseId}`);
    expect(details.status).toBe(200);
    expect(details.body.course.lessons).toEqual([]);
    expect(details.body.course.lessonCount).toBe(0);
  });

  test('Matrícula rejeita anônimo, instrutor, curso inexistente e ID inválido', async () => {
    const instr = await createAccount('instrutor_m', 'instructor');
    const student = await createAccount('aluno_m', 'student');
    const courseId = await createCourse(instr.token);

    const anonymous = await request(app).post(`/api/v1/courses/${courseId}/enroll`);
    expect(anonymous.status).toBe(401);

    const asInstructor = await request(app)
      .post(`/api/v1/courses/${courseId}/enroll`)
      .set('Authorization', `Bearer ${instr.token}`);
    expect(asInstructor.status).toBe(403);

    const missing = await request(app)
      .post('/api/v1/courses/507f1f77bcf86cd799439011/enroll')
      .set('Authorization', `Bearer ${student.token}`);
    expect(missing.status).toBe(404);

    const invalidId = await request(app)
      .post('/api/v1/courses/id-invalido/enroll')
      .set('Authorization', `Bearer ${student.token}`);
    expect(invalidId.status).toBe(400);
  });

  test('Somente o instrutor dono pode excluir o curso', async () => {
    const instr1 = await createAccount('instrutor_d1', 'instructor');
    const instr2 = await createAccount('instrutor_d2', 'instructor');
    const courseId = await createCourse(instr1.token);

    const foreignDelete = await request(app)
      .delete(`/api/v1/courses/${courseId}`)
      .set('Authorization', `Bearer ${instr2.token}`);
    expect(foreignDelete.status).toBe(403);
    expect((await request(app).get(`/api/v1/courses/${courseId}`)).status).toBe(200);

    const ownerDelete = await request(app)
      .delete(`/api/v1/courses/${courseId}`)
      .set('Authorization', `Bearer ${instr1.token}`);
    expect(ownerDelete.status).toBe(204);
    expect((await request(app).get(`/api/v1/courses/${courseId}`)).status).toBe(404);
  });

  test('Listagens "meus cursos" respeitam papel e posse', async () => {
    const instr1 = await createAccount('instrutor_l1', 'instructor');
    const instr2 = await createAccount('instrutor_l2', 'instructor');
    const student = await createAccount('aluno_l', 'student');
    await createCourse(instr1.token, { title: 'Curso do Instrutor 1' });
    await createCourse(instr2.token, { title: 'Curso do Instrutor 2' });

    const mine = await request(app)
      .get('/api/v1/courses/instructor/mine')
      .set('Authorization', `Bearer ${instr1.token}`);
    expect(mine.status).toBe(200);
    expect(mine.body.courses).toHaveLength(1);
    expect(mine.body.courses[0].title).toBe('Curso do Instrutor 1');

    const studentOnInstructorList = await request(app)
      .get('/api/v1/courses/instructor/mine')
      .set('Authorization', `Bearer ${student.token}`);
    expect(studentOnInstructorList.status).toBe(403);

    const instructorOnStudentList = await request(app)
      .get('/api/v1/courses/student/mine')
      .set('Authorization', `Bearer ${instr1.token}`);
    expect(instructorOnStudentList.status).toBe(403);

    const anonymous = await request(app).get('/api/v1/courses/instructor/mine');
    expect(anonymous.status).toBe(401);
  });

  test('PATCH ignora campos protegidos e rejeita corpo sem campo editável', async () => {
    const instr1 = await createAccount('instrutor_p1', 'instructor');
    const instr2 = await createAccount('instrutor_p2', 'instructor');
    const student = await createAccount('aluno_p', 'student');
    const courseId = await createCourse(instr1.token);

    const patch = await request(app)
      .patch(`/api/v1/courses/${courseId}`)
      .set('Authorization', `Bearer ${instr1.token}`)
      .send({
        title: 'Título Atualizado',
        instructor: instr2.user._id,
        students: [student.user._id]
      });
    expect(patch.status).toBe(200);
    expect(patch.body.course.title).toBe('Título Atualizado');
    expect(patch.body.course.instructor._id).toBe(instr1.user._id);
    expect(patch.body.course.students).toHaveLength(0);

    const onlyProtectedField = await request(app)
      .patch(`/api/v1/courses/${courseId}`)
      .set('Authorization', `Bearer ${instr1.token}`)
      .send({ instructor: instr2.user._id });
    expect(onlyProtectedField.status).toBe(400);
  });

  test('Busca trata caracteres especiais de regex como texto literal', async () => {
    const instr = await createAccount('instrutor_b', 'instructor');
    await createCourse(instr.token, { title: 'Node (avançado)' });
    await createCourse(instr.token, { title: 'Curso de React' });

    const parenthesis = await request(app).get('/api/v1/courses').query({ search: '(' });
    expect(parenthesis.status).toBe(200);
    expect(parenthesis.body.courses).toHaveLength(1);

    const wildcard = await request(app).get('/api/v1/courses').query({ search: '.*' });
    expect(wildcard.status).toBe(200);
    expect(wildcard.body.courses).toHaveLength(0);
  });

  test('Curso de instrutor removido não gera erro 500', async () => {
    const owner = await createAccount('instrutor_o', 'instructor');
    const other = await createAccount('instrutor_x', 'instructor');
    const student = await createAccount('aluno_o', 'student');
    const courseId = await createCourse(owner.token);
    await User.deleteOne({ _id: owner.user._id });

    const details = await request(app)
      .get(`/api/v1/courses/${courseId}`)
      .set('Authorization', `Bearer ${student.token}`);
    expect(details.status).toBe(200);
    expect(details.body.course.isOwner).toBe(false);

    const foreignEdit = await request(app)
      .patch(`/api/v1/courses/${courseId}`)
      .set('Authorization', `Bearer ${other.token}`)
      .send({ title: 'Tomada de Curso' });
    expect(foreignEdit.status).toBe(403);

    const foreignDelete = await request(app)
      .delete(`/api/v1/courses/${courseId}`)
      .set('Authorization', `Bearer ${other.token}`);
    expect(foreignDelete.status).toBe(403);
  });
});
