const { MongoMemoryServer } = require('mongodb-memory-server');
const getEnvConfig = require('./config/env');
const { connectDatabase, disconnectDatabase } = require('./config/database');
const { createApp } = require('./app');
const User = require('./models/User');
const Course = require('./models/Course');

async function seedSampleData() {
  const existing = await User.countDocuments();
  if (existing > 0) return;

  const instructor = await User.create({
    username: 'prof_caio',
    email: 'caio.instrutor@elearn.edu.br',
    password: 'Password123!',
    firstName: 'Caio',
    lastName: 'Fonseca',
    role: 'instructor'
  });

  const student = await User.create({
    username: 'pablo_aluno',
    email: 'pablo.aluno@elearn.edu.br',
    password: 'Password123!',
    firstName: 'Pablo',
    lastName: 'Silva',
    role: 'student'
  });

  await Course.create([
    {
      title: 'Refatoração e Código Limpo em Node.js',
      topic: 'Engenharia de Software',
      description:
        'Aprenda na prática a identificar code smells, criar testes de regressão e transformar monolitos acoplados em APIs modulares.',
      instructor: instructor._id,
      students: [student._id],
      lessons: [
        {
          number: 1,
          title: 'Diagnóstico de Débito Técnico',
          description: 'Como mapear acoplamento, duplicação e complexidade ciclomática.',
          videoType: 'url',
          videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          durationSeconds: 420
        },
        {
          number: 2,
          title: 'Separação em Camadas (Controller, Service, Repository)',
          description: 'Extraindo regras de negócio das rotas Express.',
          videoType: 'url',
          videoUrl: 'https://www.youtube.com/watch?v=Oe421EPjeBE',
          durationSeconds: 600
        }
      ]
    },
    {
      title: 'React Moderno para Aplicações Corporativas',
      topic: 'Frontend',
      description:
        'Construa interfaces desacopladas consumindo APIs REST com React Router, hooks e player de vídeo-aulas.',
      instructor: instructor._id,
      students: [],
      lessons: [
        {
          number: 1,
          title: 'Migrando Templates EJS para Componentes React',
          description: 'Estratégia prática para desacoplar o frontend do servidor.',
          videoType: 'url',
          videoUrl: 'https://www.youtube.com/watch?v=SqcY0GlETPk',
          durationSeconds: 540
        }
      ]
    }
  ]);

  console.log('Seeded demo accounts: prof_caio / Password123! and pablo_aluno / Password123!');
}

async function startMemoryServer() {
  const env = getEnvConfig();
  const mongo = await MongoMemoryServer.create();
  await connectDatabase(mongo.getUri());
  await seedSampleData();

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`e-learn API (in-memory MongoDB) running on http://localhost:${env.port}/api/v1`);
  });

  const shutdown = async () => {
    server.close();
    await disconnectDatabase();
    await mongo.stop();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startMemoryServer().catch((err) => {
  console.error('Failed to start memory dev server:', err);
  process.exit(1);
});


