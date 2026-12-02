# Etapa 2: Engenharia Reversa e Diagnóstico Técnico

**Sistema Analisado:** `emastra/e-learn` (branch `legacy`)

---

## 1. Análise de Requisitos do Sistema Legado (Engenharia Reversa)

### 1.1 Requisitos Funcionais Identificados (RF)
- **RF01 — Cadastro e Autenticação:** O sistema deve permitir o registro de novos usuários nos perfis `student` ou `instructor`, além de login e logout baseados em sessão.
- **RF02 — Catálogo de Cursos:** Visitantes e usuários autenticados devem visualizar a listagem pública de cursos e os detalhes de cada curso (título, tópico, descrição, instrutor e ementa de aulas).
- **RF03 — Gestão de Cursos pelo Instrutor:** Instrutores devem criar novos cursos, editar título/descrição de cursos existentes e visualizar seu painel de cursos.
- **RF04 — Gestão de Aulas pelo Instrutor:** Instrutores devem adicionar aulas numeradas (`lesson_number`, `lesson_title`, `lesson_body`) a um curso.
- **RF05 — Matrícula e Acesso às Aulas pelo Aluno:** Alunos devem se matricular em cursos disponíveis, acompanhar seus cursos matriculados no dashboard e abrir o conteúdo das aulas.
- **RF06 — Perfil de Usuário:** Usuários autenticados devem visualizar e editar informações de perfil (*observação: a edição encontra-se inoperante no código legado*).

### 1.2 Requisitos Não Funcionais Observados (RNF) e Lacunas
- **RNF01 — Persistência:** Armazenamento em banco orientado a documentos MongoDB via Mongoose.
- **RNF02 — Segurança de Senhas:** Armazenamento de senhas com hash `bcryptjs` (`SALT_FACTOR = 10`).
- **RNF03 — Lacunas Críticas:** Ausência de autorização granular por perfil/propriedade nas APIs/rotas, ausência de testes automatizados, ausência de proteção contra CSRF/rate limiting e acoplamento total entre regra de negócio, acesso a banco e renderização HTML (EJS).

---

## 2. Mapeamento da Arquitetura Atual e Módulos

O sistema segue um **monolito Express + EJS** onde as rotas concentram simultaneamente validação HTTP, controle de sessão, regras de negócio, acesso direto aos modelos Mongoose e renderização de HTML.

```mermaid
flowchart TD
    Browser["Navegador (Bootstrap + jQuery + EJS)"] -->|HTTP GET/POST| Express["app.js (Express + Passport + Session)"]
    Express --> RIndex["routes/index.js"]
    Express --> RUsers["routes/users.js"]
    Express --> RStudents["routes/students.js"]
    Express --> RInstructors["routes/instructors.js"]
    Express --> RCourses["routes/courses.js"]

    RUsers --> MUser["models/user.js"]
    RUsers --> MStudent["models/student.js"]
    RUsers --> MInstructor["models/instructor.js"]
    RStudents --> MStudent
    RStudents --> MCourse["models/course.js"]
    RInstructors --> MInstructor
    RInstructors --> MCourse
    RCourses --> MCourse

    MUser --> Mongo[("MongoDB")]
    MStudent --> Mongo
    MInstructor --> Mongo
    MCourse --> Mongo
```

### Inventário e Métricas Estáticas dos Módulos JS (Legado)

| Arquivo | LOC | Funções/Callbacks | Pontos de Decisão | Responsabilidade Atual |
| :--- | :---: | :---: | :---: | :--- |
| `app.js` | 99 | 7 | 7 | Bootstrap Express, conexão Mongo, sessão, Passport, rotas e erro |
| `setuppassport.js` | 44 | 8 | 6 | Serialização de usuário e estratégia `LocalStrategy` |
| `config/config.js` | 15 | 1 | 3 | Leitura de `config/config.json` para `process.env` |
| `middleware/ensureAuthenticated.js` | 12 | 1 | 1 | Verificação simples `req.isAuthenticated()` |
| `models/course.js` | 65 | 4 | 0 | Schema e métodos estáticos de `Course` e `lessons` |
| `models/instructor.js` | 59 | 4 | 0 | Schema e métodos estáticos de `Instructor` |
| `models/student.js` | 62 | 6 | 1 | Schema e métodos estáticos de `Student` e matrícula |
| `models/user.js` | 77 | 12 | 5 | Schema `User`, hash `bcrypt` em hook `pre('save')` e stubs |
| `routes/index.js` | 24 | 4 | 1 | Home, `/about` e redirecionamento `/dashboard` |
| `routes/courses.js` | 30 | 7 | 3 | Listagem de cursos, detalhes e visualização de aula |
| `routes/instructors.js` | 125 | 15 | 11 | Dashboard, criação/edição de cursos e criação de aulas |
| `routes/students.js` | 40 | 6 | 5 | Dashboard, matrícula em curso e lista de aulas |
| `routes/users.js` | 168 | 16 | 11 | Signup, login, logout, perfil e edição (stub quebrado) |

---

## 3. Relatório de Débito Técnico

### 3.1 Acoplamento Elevado
- **Mistura de camadas nas rotas:** Arquivos em `routes/` executam validação (`express-validator`), manipulação de `req.flash`, transformação de dados, persistência via modelos Mongoose e renderização `res.render` / `res.redirect` na mesma função.
- **Acoplamento bidirecional e duplicação de dados no banco:** `Course` armazena `students: [{ student_username }]` e `instructor` por string; `Student` e `Instructor` duplicam `courses: [{ course_id, course_title }]`. Ao renomear um curso via `Course.modifyCourse`, os títulos armazenados em `Instructor.courses` e `Student.courses` ficam dessincronizados.
- **Acoplamento UI ↔ Servidor:** As regras de exibição (ex.: quem pode se matricular ou editar) estão replicadas dentro dos templates EJS (`views/courses/details.ejs`), impossibilitando consumo por SPA ou aplicativo móvel sem reescrita da camada HTTP.

### 3.2 Duplicação de Código e Templates
- **Rotas de validação e flash repetidas:** O padrão de `validationResult(req)` + `errors.array().forEach(...)` + `req.flash('error', ...)` + `res.redirect(...)` é repetido 4 vezes entre `routes/users.js` e `routes/instructors.js`.
- **Views copiadas com mínima variação:** `views/instructors/dashboard.ejs` (51 linhas) e `views/students/dashboard.ejs` (51 linhas) são praticamente idênticas, inclusive mantendo classes e textos residuais de um template de hotelaria/eventos (`class="hotel"`, `alt="Hotel 1"`, `"Speaker Details Section"` em `views/courses/details.ejs`).

### 3.3 Complexidade e Fluxo de Controle
- **Concentração de responsabilidade:** `routes/users.js` (168 LOC, 11 pontos de decisão) concentra o fluxo de `POST /signup` (~78 linhas) encadeando validação, consulta de duplicidade, bifurcação `student`/`instructor`, persistência sem `return` em `saveStudent`/`saveInstructor` (condição de corrida) e middleware `passport.authenticate`.
- **`routes/instructors.js` (125 LOC, 11 pontos de decisão):** concentra 6 endpoints com manipulação manual de arrays associativos (`var info = []`) e encadeamento de promises sem tratamento padronizado de erros de domínio.

### 3.4 Bugs Latentes, Segurança e Baixa Manutenibilidade
1. **Variáveis globais implícitas:** `models/course.js` (`courseId = ...`, `lesson_number = ...`, `title = ...`) e `models/student.js` (`student_username = ...`, `course_id = ...`) e `routes/students.js` (`info = []`) atribuem variáveis sem `const`/`let`/`var`, vazando para o escopo global e causando risco de colisão em requisições concorrentes.
2. **Controle de acesso quebrado (Broken Access Control / IDOR):**
   - `ensureAuthenticated` verifica apenas se existe sessão, **não verifica** `req.user.type === 'instructor'` nem se o instrutor é dono do curso antes de editar ou criar aula (`routes/instructors.js`).
   - `POST /students/course/register` aceita `req.body.student_username` do cliente em vez de usar `req.user.username`, permitindo matricular terceiros e duplicar matrículas.
   - `POST /users/signup` usa `if (type == 'student') ... else ...`, criando um instrutor caso qualquer valor inesperado seja enviado em `type`.
3. **Segredo exposto e configuração insegura:** `app.js` define `secret: "TKRv0IJsHYqrvagQ#&!F!%V]Ww/4KiVs$s<<MX"` em texto plano e `config/config.json` é versionado no Git.
4. **Bugs funcionais e de tratamento de erro:**
   - `POST /users/:username/edit` (`routes/users.js`) sempre retorna mensagem de erro fixa (funcionalidade quebrada) e `User.updateStudent`/`User.updateInstructor` são funções vazias.
   - `routes/courses.js` passa array `[req.params.courseId]` para `findById` e não valida se `course` ou `lesson` existem (`null`), gerando erro `500`.
   - `routes/users.js` chama `next(404)` com número literal em vez de `createError(404)`, impedindo tratamento adequado pelo *error handler*.
   - `routes/instructors.js` e `routes/students.js` importam `const User = require('./../models/instructor')` (import incorreto e não utilizado).
5. **Dependências e observabilidade:** `package.json` usa curingas `"*"`, `engines.node: "9.11.2"`, `http-errors` não declarado em `package.json`, avisos de dependência circular do Mongoose no Node 20 e **24 vulnerabilidades** reportadas pelo `npm audit` (6 baixas, 5 moderadas, 8 altas, 5 críticas).
6. **Falta de documentação técnica e testes:** `README.md` tem apenas 4 linhas sem instrução de setup de banco/variáveis de ambiente, e não há nenhum teste automatizado.
