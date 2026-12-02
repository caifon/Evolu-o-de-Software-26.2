# Evidências de Código: Comparativo "Antes vs. Depois"

Este documento reúne os principais trechos comparativos entre o sistema legado (`branch legacy`) e a versão refatorada/modernizada (`branch main`), demonstrando a redução de acoplamento, correção de vulnerabilidades, eliminação de *code smells* e evolução funcional para vídeo-aulas.

---

## 1. Inicialização, Segurança e Testabilidade (`app.js` → `src/app.js` + `src/config/env.js`)

### Antes (`app.js`, legado)
```js
require('./config/config.js'); // lia config/config.json versionado no Git
mongoose.connect(process.env.MONGODB_URI, { useNewUrlParser: true }); // conexão no escopo global

app.use(session({
  secret: "TKRv0IJsHYqrvagQ#&!F!%V]Ww/4KiVs$s<<MX", // segredo exposto no código-fonte
  resave: true,
  saveUninitialized: true
}));

app.listen(app.get('port')); // impedia importação do app em testes sem abrir porta TCP
```
- **Problemas:** Segredo de sessão *hardcoded*, `config/config.json` versionado, acoplamento imediato ao banco/porta impedindo testes automatizados (*Michael Feathers*).

### Depois (`src/app.js` + `src/config/env.js` + `src/server.js`)
```js
// src/app.js
function createApp() {
  const env = getEnvConfig();
  const app = express();
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: env.corsOrigin, credentials: true }));
  app.use(express.json());
  app.use('/api/v1', apiRouter);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
```
- **Melhorias:** Variáveis validadas em `env.js` via `.env`; separação entre criação da aplicação (`createApp()`) e abertura de porta/banco (`server.js`), permitindo suíte de testes de integração isolada com Supertest + MongoDB Memory Server.

---

## 2. Variáveis Globais Implícitas e Acoplamento de Dados (`models/course.js` → `src/services/lessonService.js` + `src/models/Course.js`)

### Antes (`models/course.js`, legado)
```js
CourseSchema.statics.addLesson = (info) => {
  courseId = info['courseId'];       // variável global implícita!
  lesson_number = info['lesson_number'];
  lesson_title = info['lesson_title'];
  lesson_body = info['lesson_body'];

  return Course.findByIdAndUpdate(courseId, {
    $push: {'lessons': {lesson_number: lesson_number, lesson_title: lesson_title, lesson_body:lesson_body}}
  }, { safe: true, upsert: true });
};
```
- **Problemas:** Atribuições sem `const`/`let` vazavam para o escopo global (risco de condição de corrida entre requisições); `upsert: true` criava documentos inválidos se o ID não existisse; aulas suportavam apenas texto.

### Depois (`src/services/lessonService.js` + `src/repositories/courseRepository.js`)
```js
async function createLesson(courseId, instructorId, data, uploadedFile) {
  const course = await courseRepository.findById(courseId);
  if (!course) throw new AppError('Curso não encontrado.', 404);
  if (course.instructor._id.toString() !== instructorId) {
    throw new AppError('Você não tem permissão para adicionar aulas neste curso.', 403);
  }
  // ... valida origem ('upload', 'url' ou 'text') e delega persistência ao repository
}
```
- **Melhorias:** Escopo léxico estrito, validação de existência (404) e propriedade do curso (403), separação Service/Repository e suporte a **vídeo-aulas** (`upload` com streaming HTTP 206 ou `url`).

---

## 3. Controle de Acesso e Matrícula Idempotente (`routes/students.js` → `src/services/courseService.js`)

### Antes (`routes/students.js`, legado)
```js
router.post('/course/register', ensureAuthenticated, function(req, res, next) {
  info = []; // global implícita + array usado como objeto
  info['student_username'] = req.body.student_username; // IDOR: aceitava usuário arbitrário
  info['course_id'] = req.body.course_id;
  info['course_title'] = req.body.course_title;
  Student.register(info).then((student) => { ... });
});
```
- **Problemas:** Qualquer usuário logado podia matricular terceiros alterando `req.body.student_username`; `$push` permitia matrículas duplicadas; `course_title` era replicado em `Student.courses` ficando dessincronizado quando o curso era renomeado.

### Depois (`src/routes/courseRoutes.js` + `src/services/courseService.js` + `src/repositories/courseRepository.js`)
```js
// src/routes/courseRoutes.js
router.post('/:courseId/enroll', authenticate, authorize('student'), courseController.enrollInCourse);

// src/repositories/courseRepository.js
function addStudent(courseId, studentId) {
  return Course.findByIdAndUpdate(
    courseId,
    { $addToSet: { students: studentId } },
    { new: true }
  ).populate('instructor', INSTRUCTOR_FIELDS);
}
```
- **Melhorias:** Uso exclusivo do `req.user.id` autenticado via JWT, RBAC restringindo matrícula a `student`, `$addToSet` garantindo idempotência e normalização por `ObjectId`.

---

## 4. Correção de Stub Quebrado na Edição de Perfil (`routes/users.js` → `src/services/authService.js`)

### Antes (`routes/users.js`, legado)
```js
router.post('/:username/edit', ensureAuthenticated, function(req, res) {
  // ... lia campos do req.body e ignorava todos eles
  req.flash("error", "Error while updating the profile. You might try again later.");
  res.redirect(`/users/${username}/edit`);
});
```

### Depois (`src/services/authService.js`)
```js
async function updateProfile(userId, updates) {
  if (updates.email) {
    const existingEmail = await userRepository.findOneByCredentials({ email: updates.email });
    if (existingEmail && existingEmail._id.toString() !== userId) {
      throw new AppError('Este e-mail já está em uso por outro usuário.', 409);
    }
  }
  const updated = await userRepository.updateProfileById(userId, updates);
  if (!updated) throw new AppError('Usuário não encontrado.', 404);
  return updated.toJSON();
}
```
- **Melhorias:** Funcionalidade restaurada, verificação de unicidade de e-mail (`409 Conflict`), validação de entrada via `zod` e cobertura por teste automatizado (`tests/auth.test.js`).
