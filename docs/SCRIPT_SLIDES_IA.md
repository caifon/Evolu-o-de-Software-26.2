# Prompt / Script Pronto para Gerador de Slides em IA (Gamma, Canva, Tome, etc.)

Copie e cole o texto abaixo na IA de slides da sua preferência:

---

Crie uma apresentação acadêmica profissional (11 slides, estilo técnico moderno, paleta azul-marinho/índigo escuro e branco, fonte limpa) para uma apresentação presencial de 10 a 15 minutos na **Universidade Católica do Salvador (UCSAL)**, disciplina de Evolução e Manutenção de Software (2026.2).

**Título:** Evolução e Modernização de um Sistema Legado: Refatoração de Plataforma Educacional para API REST Node.js com Vídeo-Aulas e Frontend React  
**Integrantes:** Caio Roldão de Almeida Fonseca, Matheus Biscaia Ferreira Rodrigues, Pablo Enrique Alfaya Perdiz e Rodrigo Rangel Biscaia  
**Repositório:** https://github.com/caifon/Evolu-o-de-Software-26.2

Estruture exatamente nos 11 slides abaixo, mantendo textos curtos, diretos e visuais (use tabelas comparativas, diagramas simples e cards):

### Slide 1 — Capa
- **Título:** Evolução e Modernização de Sistema Legado: Plataforma E-LEARN
- **Subtítulo:** Refatoração para API REST Node.js 20, Vídeo-Aulas (HTTP 206) e Frontend React
- **Rodapé:** UCSAL 2026.2 | Caio Fonseca, Matheus Biscaia, Pablo Enrique e Rodrigo Biscaia

### Slide 2 — O Sistema Legado Escolhido (`emastra/e-learn`)
- **O que é:** Plataforma web educacional de 2019 (instrutores publicam cursos/aulas; alunos se matriculam e leem aulas).
- **Stack Original:** Monolito Node.js `9.11.2`, Express, EJS (renderização acoplada no servidor), Passport.js, Mongoose e jQuery.
- **Por que escolhemos:** Domínio claro de cursinho online, múltiplos perfis (`student` e `instructor`), código gerenciável e débitos técnicos reais para evolução para vídeo-aulas.

### Slide 3 — Engenharia Reversa e Requisitos Mapeados
- **6 Requisitos Funcionais extraídos do código:**
  - RF01: Cadastro e login (`student` / `instructor`)
  - RF02: Catálogo público e detalhes do curso
  - RF03: Criação/edição de cursos pelo instrutor
  - RF04: Adição de aulas numeradas
  - RF05: Matrícula e acesso às aulas pelo aluno
  - RF06: Edição de perfil *(quebrada no legado por stub fixo de erro)*
- **Visual sugerido:** Diagrama do monolito antigo (Navegador EJS/jQuery -> Express Routes acopladas -> Mongoose -> MongoDB).

### Slide 4 — Diagnóstico de Débito Técnico (Problemas Reais)
- **Segurança Crítica:** Segredo de sessão *hardcoded* em `app.js`; rotas de instrutor sem checagem de papel/dono; falha de IDOR na matrícula (`req.body.student_username`).
- **Bugs e Code Smells:** Variáveis globais implícitas em `models/course.js` e `models/student.js`; condição de corrida no cadastro; duplicação de HTML nos dashboards (`views/`).
- **Dependências e Qualidade:** **24 vulnerabilidades** no `npm audit` (8 altas, 5 críticas), **0 testes automatizados** e Mongoose 5 incompatível com MongoDB 7.

### Slide 5 — Estratégia de Refatoração e Testes (Feathers & Fowler)
- **1º Passo (Testes antes de mexer):** Criação de *seam* (`createApp()`) e suíte automatizada com **Jest + Supertest + MongoDB Memory Server**.
- **2º Passo (Arquitetura em Camadas):** `Routes → Validators (Zod) → Middlewares (JWT/RBAC) → Controllers → Services → Repositories → Models`.
- **Resultado da Suíte (`npm test`):** 3 suítes aprovadas (`auth`, `courses`, `lessons-video`) — **6/6 testes passando** e **0 vulnerabilidades** após atualização para Node 20 LTS.

### Slide 6 — Evolução Funcional: Hospedagem de Vídeo-Aulas
- **Antes:** Aulas apenas em texto (`lesson_body`).
- **Depois:**
  - Suporte a upload de vídeo (`.mp4`/`.webm` via `multer`), link externo (YouTube/MP4) ou texto.
  - Streaming nativo em *chunks* via `HTTP 206 Partial Content` (`Accept-Ranges` / `Content-Range`).
  - Nova coleção `Progress` para marcação de aulas concluídas e barra de progresso (%).

### Slide 7 — Evidência: Antes vs. Depois no Código
- **Coluna Esquerda (Antes — Legado):**
  - `models/course.js`: variáveis globais implícitas (`courseId = info['courseId']`).
  - `routes/students.js`: aceitava `student_username` do body + duplicava com `$push`.
  - `routes/users.js`: `POST /:username/edit` sempre retornava erro.
- **Coluna Direita (Depois — Refatorado):**
  - `lessonService.js`: escopo estrito, valida posse do curso (`403`) e streaming HTTP 206.
  - `courseRepository.js`: `$addToSet` idempotente usando `req.user.id` do JWT.
  - `authService.js`: edição de perfil funcional com validação Zod.

### Slide 8 — Modernização do Frontend em React 18
- **De EJS + jQuery acoplado → SPA React 18 + Vite** (`frontend/`).
- **Funcionalidades entregues:**
  - Catálogo com busca em tempo real por título/tópico.
  - Painel do Instrutor (criar/excluir cursos e publicar vídeo-aulas).
  - Painel do Aluno com barras de progresso.
  - Player de vídeo-aula (`VideoPlayer.jsx`) integrado à API REST.

### Slide 9 — Demonstração Prática (Comparativo Ao Vivo)
- **Parte 1 (Legado — vídeo curto/prints):** Interface EJS antiga (template residual de eventos), aula só em texto e erro ao editar perfil.
- **Parte 2 (Modernizado — ao vivo):**
  1. Subir API (`npm run dev:memory`) + React (`npm run dev`)
  2. Login como Instrutor (`prof_caio`) e publicação de vídeo-aula
  3. Login como Aluno (`pablo_aluno`), matrícula, reprodução no player e conclusão da aula (%)

### Slide 10 — Viabilidade, Riscos e Roadmap Futuro
- **Viabilidade e Negócio:** Transformação de repositório textual em produto EdTech real; API desacoplada pronta para app mobile.
- **Riscos Mitigados:** Regressão (Jest/Supertest), IDOR (JWT + RBAC), upload pesado (MIME/tamanho + HTTP 206).
- **Evolução Futura:** Migrar disco local para Object Storage (**AWS S3 / Cloudflare R2**), transcodificação **HLS (FFmpeg + BullMQ)** e **CI/CD** no GitHub Actions.

### Slide 11 — Conclusão e Contribuição no GitHub
- **Resumo de Resultados:** 24 → 0 vulnerabilidades | 0 → 6 testes passando | Arquitetura em camadas + React + Vídeo-aulas.
- **Colaboração em Equipe:** Histórico com branch `legacy` preservada e 4 Pull Requests revisados no GitHub (`caifon/Evolu-o-de-Software-26.2`).
- **Referências:** Fowler (2020), Martin (2011), Feathers (2013), Sommerville (2019).
