# E-LEARN 2.0 — Evolução e Modernização de Sistema Legado

Projeto prático da disciplina de **Evolução e Manutenção de Software** (**UCSAL — 2026.2**), focado na engenharia reversa, diagnóstico de débito técnico, testes automatizados, refatoração e evolução funcional de um sistema educacional legado para uma **plataforma moderna de cursos e vídeo-aulas**.

---

## Integrantes do Grupo
- **Caio Roldão de Almeida Fonseca**
- **Matheus Biscaia Ferreira Rodrigues**
- **Pablo Enrique Alfaya Perdiz**
- **Rodrigo Rangel Biscaia**

---

## Sistema Legado Base e Organização das Branches

- **Repositório original:** [`emastra/e-learn`](https://github.com/emastra/e-learn) (commit base `ec76d2f`)
- **Branch `legacy`:** código-fonte original preservado integralmente para comparação técnica e demonstração "Antes vs. Depois".
- **Branch `main`:** linha principal consolidada com documentação das etapas, relatório técnico ABNT e evolução integrada via Pull Requests da equipe.

### Divisão de Contribuições no GitHub
| Integrante | Branch / Pull Request | Escopo Principal |
| :--- | :--- | :--- |
| **Caio Roldão de Almeida Fonseca** | `feat/core-auth-tests` | Atualização Node 20 / Docker, arquitetura base (`src/`), autenticação JWT, RBAC, correção do perfil e testes de auth |
| **Pablo Enrique Alfaya Perdiz** | `feat/courses-rbac-enrollment` | Modelos normalizados, CRUD de cursos com validação de posse, matrícula idempotente e testes de cursos |
| **Matheus Biscaia Ferreira Rodrigues** | `feat/video-lessons-streaming` | Módulo de vídeo-aulas, upload (`multer`), streaming `HTTP 206 Partial Content`, progresso do aluno e testes |
| **Rodrigo Rangel Biscaia** | `feat/react-frontend` | Interface SPA em React 18 + Vite (catálogo, dashboards, perfil e player de vídeo-aulas) |

---

## O que mudou do Legado para a Versão Modernizada?

| Aspecto | Sistema Legado (`branch legacy`) | Versão Modernizada (`e-learn 2.0`) |
| :--- | :--- | :--- |
| **Runtime** | Node.js `9.11.2` (obsoleto) | **Node.js 20 LTS** |
| **Segurança e Dependências** | 24 vulnerabilidades (`npm audit`), segredo de sessão exposto em `app.js`, sem RBAC e falha de IDOR na matrícula | **0 vulnerabilidades**, segredos via `.env`, **JWT + RBAC** (`student`/`instructor`), validação de posse e matrícula vinculada ao `req.user.id` |
| **Arquitetura** | Monolito acoplado (rotas misturando HTTP, Mongoose e renderização EJS) | **Arquitetura em camadas** (`Routes → Validators → Middlewares → Controllers → Services → Repositories → Models`) |
| **Qualidade de Código** | Variáveis globais implícitas, condição de corrida no cadastro e edição de perfil quebrada (*stub*) | Escopo estrito, validações **Zod**, tratamento centralizado de erros (`AppError`) e edição de perfil funcional |
| **Formato das Aulas** | Apenas texto simples (`lesson_body`) | **Vídeo-aulas** via upload (streaming `HTTP 206`), link externo (YouTube/MP4) ou texto + **controle de progresso (%)** |
| **Frontend** | Templates EJS acoplados + jQuery | **SPA desacoplada em React 18 + Vite** |
| **Testes Automatizados** | Nenhum (`0` testes) | **Jest + Supertest + MongoDB Memory Server** (3 suítes cobrindo autenticação, cursos e vídeo-aulas) |

---

## Estrutura do Repositório

```text
e-learn/
├── docs/                                         # Entregáveis escritos e Relatório ABNT (PDF/DOCX)
├── src/                                          # Backend Node.js refatorado em camadas
│   ├── config/                                   # Variáveis de ambiente (.env) e conexão MongoDB
│   ├── models/                                   # Schemas Mongoose normalizados (User, Course, Progress)
│   ├── repositories/                             # Encapsulamento de queries no banco
│   ├── services/                                 # Regras de negócio, streaming HTTP 206 e progresso
│   ├── controllers/                              # Orquestração HTTP REST
│   ├── middlewares/                              # Autenticação JWT, RBAC, Multer, Zod e ErrorHandler
│   ├── routes/                                   # Endpoints versionados (/api/v1)
│   └── validators/                               # Schemas de validação Zod
├── frontend/                                     # Aplicação SPA em React 18 + Vite
├── tests/                                        # Testes automatizados (Jest + Supertest)
├── uploads/videos/                               # Armazenamento local de vídeos (ignorado no Git)
├── docker-compose.yml                            # Serviço MongoDB 7 para execução persistente
└── .env.example                                  # Modelo de variáveis de ambiente
```

---

## Documentação e Entregáveis (Pasta `docs/`)

- **Relatório Técnico Formal (ABNT, 11 páginas):** [docs/Relatorio_Tecnico_ABNT_e-learn.pdf](docs/Relatorio_Tecnico_ABNT_e-learn.pdf) ([versão Word](docs/Relatorio_Tecnico_ABNT_e-learn.docx))
- **Etapa 1 — Ficha Técnica e Escolha do Legado:** [docs/ETAPA1_SISTEMA_LEGADO.md](docs/ETAPA1_SISTEMA_LEGADO.md)
- **Etapa 2 — Engenharia Reversa e Débito Técnico:** [docs/ETAPA2_ENGENHARIA_REVERSA_DEBITO_TECNICO.md](docs/ETAPA2_ENGENHARIA_REVERSA_DEBITO_TECNICO.md)
- **Etapa 3 — Plano de Modularização e Evolução:** [docs/ETAPA3_PLANO_REFATORACAO_E_EVOLUCAO.md](docs/ETAPA3_PLANO_REFATORACAO_E_EVOLUCAO.md)
- **Evidências Antes vs. Depois:** [docs/EVIDENCIAS_ANTES_DEPOIS.md](docs/EVIDENCIAS_ANTES_DEPOIS.md)
- **Viabilidade, Prazo e Riscos:** [docs/VIABILIDADE_E_ANALISE_CRITICA.md](docs/VIABILIDADE_E_ANALISE_CRITICA.md)
- **Etapa 5 — Roteiro de Apresentação e Slides:** [docs/ETAPA5_ROTEIRO_APRESENTACAO.md](docs/ETAPA5_ROTEIRO_APRESENTACAO.md)

---

## Como Executar Localmente (após integração completa na `main`)

### Pré-requisitos
- **Node.js 20+** e **npm**
- **Docker** *(opcional — o modo `dev:memory` sobe MongoDB em memória automaticamente)*

### Opção 1: Modo Rápido (sem instalar ou abrir MongoDB)
1. **Subir o Backend + dados de demonstração:**
   ```bash
   npm install
   npm run dev:memory
   ```
   A API ficará disponível em `http://localhost:3001/api/v1` com duas contas criadas automaticamente:
   - **Instrutor:** `prof_caio` / `Password123!`
   - **Aluno:** `pablo_aluno` / `Password123!`

2. **Subir o Frontend React (em outro terminal):**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Acesse `http://localhost:5173`.

### Opção 2: Modo Persistente com Docker (MongoDB 7)
```bash
cp .env.example .env
docker compose up -d
npm start
```

### Executar Testes Automatizados
```bash
npm test
```
