# Etapa 1: Escolha e Descrição do Sistema Legado

**Equipe:** Caio Roldão de Almeida Fonseca, Matheus Biscaia Ferreira Rodrigues, Pablo Enrique Alfaya Perdiz e Rodrigo Rangel Biscaia  
**Repositório Base:** `emastra/e-learn` (https://github.com/emastra/e-learn)  
**Repositório do Projeto:** https://github.com/caifon/Evolu-o-de-Software-26.2  
**Branch/Baseline Legado:** `legacy` (commit `ec76d2f` preservado integralmente)

---

## 1. Ficha Técnica do Sistema

| Item | Descrição |
| :--- | :--- |
| **Nome do Sistema** | E-LEARN (`e-learn`) |
| **Objetivo Principal** | Plataforma web de ensino online (*e-learning*) que permite a instrutores criar cursos e aulas, e a alunos se cadastrarem, realizarem matrícula em cursos disponíveis e acessarem as aulas em seus respectivos painéis. |
| **Arquitetura Legada** | Monolito MVC acoplado com renderização no lado do servidor (*Server-Side Rendering*). |
| **Runtime / Linguagem** | Node.js (declarado `9.11.2` em `package.json`) / JavaScript (ES5/ES6 misto). |
| **Framework Web & Templates** | Express.js (`*`), EJS (`*`), `express-session`, `connect-flash`, `cookie-parser`. |
| **Banco de Dados & ODM** | MongoDB + Mongoose (`*`). |
| **Autenticação & Segurança** | Passport.js (`passport` + `passport-local`) com hash de senha via `bcryptjs` (`^2.4.3`). |
| **Validação & Logs** | `express-validator` (`^5.3.0`) e `morgan` (`^1.9.1`). |
| **Frontend Legado** | Templates `.ejs`, Bootstrap, Font Awesome, jQuery e CSS estático (`public/css/style.css`). |
| **Testes Automatizados** | Inexistentes (nenhum script de teste ou diretório de testes no repositório original). |

---

## 2. Mapeamento das Principais Funcionalidades Atuais

Com base na inspeção das rotas (`routes/*.js`) e visões (`views/*.ejs`):

1. **Página Inicial e Catálogo Público (`routes/index.js`, `routes/courses.js`):**
   - `GET /`: listagem inicial dos cursos cadastrados (`Course.findCourses()`).
   - `GET /courses/all`: catálogo geral de cursos.
   - `GET /courses/:id/details`: página de detalhes do curso, instrutor, lista de aulas e botão condicional de matrícula (para aluno) ou edição/adição de aula (para instrutor dono do curso).
   - `GET /about`: página institucional estática.

2. **Autenticação, Cadastro e Perfil (`routes/users.js`, `setuppassport.js`):**
   - `GET/POST /users/signup`: cadastro de usuário com seleção de perfil (`student` ou `instructor`), criação de registro em `User` + `Student`/`Instructor` e login automático via Passport.
   - `GET/POST /users/login`: autenticação local por `username` e `password`.
   - `GET /users/logout`: encerramento de sessão.
   - `GET /dashboard`: redireciona dinamicamente para `/students/dashboard` ou `/instructors/dashboard` conforme `req.user.type`.
   - `GET /users/:username`: visualização de perfil do usuário.
   - `GET/POST /users/:username/edit`: tela de edição de perfil (atualmente incompleta/quebrada no legado).

3. **Portal do Instrutor (`routes/instructors.js`):**
   - `GET /instructors/dashboard`: painel com os cursos criados pelo instrutor.
   - `GET/POST /instructors/createCourse`: criação de curso (`title`, `topic`, `description`).
   - `GET/POST /instructors/modifyCourse/:courseId`: edição de título e descrição do curso.
   - `GET/POST /instructors/:courseId/createLesson`: adição de aula (`lesson_number`, `lesson_title`, `lesson_body` em texto) vinculada ao curso.

4. **Portal do Aluno e Consumo de Aulas (`routes/students.js`, `routes/courses.js`):**
   - `GET /students/dashboard`: painel com os cursos em que o aluno está matriculado.
   - `POST /students/course/register`: matrícula de aluno em um curso.
   - `GET /students/:courseId/viewLessons`: listagem das aulas de um curso para o aluno.
   - `GET /courses/:courseId/lessons/:lesson_id`: visualização do conteúdo de uma aula específica (hoje apenas texto).

---

## 3. Justificativa da Escolha e Lista Preliminar de Problemas

### Por que o sistema foi escolhido?
O `e-learn` representa fielmente um sistema web legado de pequeno/médio porte construído em 2019 com Node.js antigo e renderização acoplada em EJS + jQuery. Ele possui domínio claro de plataforma de cursos ("cursinho"), múltiplos perfis de usuário (`student` e `instructor`) e um volume de código gerenciável pela equipe para realizar análise profunda, criação de testes de regressão, refatoração completa do backend para arquitetura em camadas, evolução para **hospedagem/streaming de vídeo-aulas** e modernização da interface para **React**.

### Lista Preliminar de Problemas Encontrados
1. **Dependências obsoletas e vulneráveis:** `engines.node` aponta para `9.11.2`; `package.json` usa curingas (`"*"`) em pacotes críticos; `npm install` em Node 20 acusou **24 vulnerabilidades** (8 altas e 5 críticas) e pacotes depreciados (`bson@1.1.0`, `lodash.get@4.4.2`).
2. **Dependência fantasma:** `app.js` importa `http-errors`, que não está declarado em `package.json`.
3. **Ausência total de testes automatizados:** não há suíte unitária nem de integração, tornando qualquer alteração arriscada.
4. **Falhas de segurança e controle de acesso:** segredo de sessão *hardcoded* em `app.js`; arquivo `config/config.json` versionado; rotas de instrutor sem checagem de papel (`role`) ou posse do curso; matrícula de aluno aceitando `student_username` arbitrário vindo do corpo da requisição.
5. **Bugs e *code smells* de implementação:** variáveis globais implícitas em `models/course.js` e `models/student.js`; arrays usados como objetos associativos (`var info = []`); fluxo de edição de perfil quebrado (*stub*); dados duplicados e dessincronizados entre `Course`, `Instructor` e `Student`.
6. **Limitação funcional do produto legado:** as aulas suportam apenas texto simples (`lesson_body`), sem suporte a vídeo-aulas, streaming ou acompanhamento de progresso.
