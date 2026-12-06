const fs = require('fs');
const path = require('path');
const request = require('supertest');
const { setupTestApp, clearCollections, teardownTestApp } = require('./setup');
const getEnvConfig = require('../src/config/env');

let app;
const createdFiles = [];

beforeAll(async () => {
  app = await setupTestApp();
}, 30000);

afterEach(async () => {
  await clearCollections();
  for (const filePath of createdFiles.splice(0, createdFiles.length)) {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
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

describe('API Vídeo-Aulas, Streaming HTTP 206 e Progresso', () => {
  test('Upload de vídeo, bloqueio sem matrícula, streaming Range 206 e marcação de progresso', async () => {
    const instr = await createAccount('prof_video', 'instructor');
    const student = await createAccount('aluno_video', 'student');

    const courseRes = await request(app)
      .post('/api/v1/courses')
      .set('Authorization', `Bearer ${instr.token}`)
      .send({
        title: 'Cursinho Full-Stack',
        topic: 'Web',
        description: 'Curso com vídeo-aulas hospedadas na plataforma.'
      });
    const courseId = courseRes.body.course._id;

    const fakeMp4 = Buffer.from('00000018667479706d703432000000006d70343269736f6d', 'hex');

    const uploadRes = await request(app)
      .post(`/api/v1/courses/${courseId}/lessons`)
      .set('Authorization', `Bearer ${instr.token}`)
      .field('number', '1')
      .field('title', 'Aula 1 - Introdução em Vídeo')
      .field('description', 'Explicação inicial do módulo.')
      .field('videoType', 'upload')
      .attach('video', fakeMp4, { filename: 'aula1.mp4', contentType: 'video/mp4' });

    expect(uploadRes.status).toBe(201);
    const lesson = uploadRes.body.lesson;
    expect(lesson.videoType).toBe('upload');
    expect(lesson.videoPath).toMatch(/^lesson-/);

    const { uploadsDir } = getEnvConfig();
    createdFiles.push(path.join(uploadsDir, lesson.videoPath));

    const forbiddenStream = await request(app)
      .get(`/api/v1/courses/${courseId}/lessons/${lesson._id}/stream`)
      .set('Authorization', `Bearer ${student.token}`);
    expect(forbiddenStream.status).toBe(403);

    await request(app)
      .post(`/api/v1/courses/${courseId}/enroll`)
      .set('Authorization', `Bearer ${student.token}`);

    const streamRes = await request(app)
      .get(`/api/v1/courses/${courseId}/lessons/${lesson._id}/stream`)
      .set('Authorization', `Bearer ${student.token}`)
      .set('Range', 'bytes=0-7');

    expect(streamRes.status).toBe(206);
    expect(streamRes.headers['accept-ranges']).toBe('bytes');
    expect(streamRes.headers['content-range']).toMatch(/^bytes 0-7\//);

    const completeRes = await request(app)
      .post(`/api/v1/courses/${courseId}/lessons/${lesson._id}/complete`)
      .set('Authorization', `Bearer ${student.token}`);

    expect(completeRes.status).toBe(200);
    expect(completeRes.body.progress.completedCount).toBe(1);
    expect(completeRes.body.progress.percentage).toBe(100);
  });
});


