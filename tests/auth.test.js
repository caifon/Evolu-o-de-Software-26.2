const request = require('supertest');
const { setupTestApp, clearCollections, teardownTestApp } = require('./setup');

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

describe('API /api/v1/auth', () => {
  test('POST /signup cria usuário student com JWT e rejeita role inválida', async () => {
    const invalidRoleRes = await request(app).post('/api/v1/auth/signup').send({
      username: 'usuario_x',
      email: 'x@elearn.edu.br',
      password: 'Password123!',
      firstName: 'Teste',
      lastName: 'User',
      role: 'admin'
    });
    expect(invalidRoleRes.status).toBe(400);

    const validRes = await request(app).post('/api/v1/auth/signup').send({
      username: 'bicas_aluno',
      email: 'bicas@elearn.edu.br',
      password: 'Password123!',
      firstName: 'Bicas',
      lastName: 'Costa',
      role: 'student'
    });

    expect(validRes.status).toBe(201);
    expect(validRes.body.token).toBeTruthy();
    expect(validRes.body.user.role).toBe('student');
    expect(validRes.body.user.password).toBeUndefined();
  });

  test('POST /login autentica usuário existente e rejeita senha incorreta', async () => {
    await request(app).post('/api/v1/auth/signup').send({
      username: 'biscaia_prof',
      email: 'biscaia@elearn.edu.br',
      password: 'Password123!',
      firstName: 'Biscaia',
      lastName: 'Lima',
      role: 'instructor'
    });

    const badRes = await request(app).post('/api/v1/auth/login').send({
      username: 'biscaia_prof',
      password: 'wrong-password'
    });
    expect(badRes.status).toBe(401);

    const okRes = await request(app).post('/api/v1/auth/login').send({
      username: 'biscaia_prof',
      password: 'Password123!'
    });
    expect(okRes.status).toBe(200);
    expect(okRes.body.token).toBeTruthy();
    expect(okRes.body.user.username).toBe('biscaia_prof');
  });

  test('GET/PATCH /me permite editar perfil (corrige stub quebrado do legado)', async () => {
    const signup = await request(app).post('/api/v1/auth/signup').send({
      username: 'caio_dev',
      email: 'caio@elearn.edu.br',
      password: 'Password123!',
      firstName: 'Caio',
      lastName: 'Fonseca',
      role: 'student'
    });

    const token = signup.body.token;

    const patchRes = await request(app)
      .patch('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .send({
        firstName: 'Caio Roldão',
        email: 'caio.novo@elearn.edu.br'
      });

    expect(patchRes.status).toBe(200);
    expect(patchRes.body.user.firstName).toBe('Caio Roldão');
    expect(patchRes.body.user.email).toBe('caio.novo@elearn.edu.br');
  });
});
