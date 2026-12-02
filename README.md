# E-LEARN (Versão Modernizada 2.0)

Plataforma de cursos e hospedagem de vídeo-aulas evoluída a partir do sistema legado `emastra/e-learn` (branch `legacy`).

## Arquitetura
- **Backend (`src/`):** Node.js 20, Express, Mongoose 8, JWT, RBAC (`student`/`instructor`), validação com Zod, upload de vídeos (`multer`) e streaming com suporte a `HTTP 206 Partial Content`.
- **Frontend (`frontend/`):** React 18 + Vite + React Router.
- **Testes (`tests/`):** Jest + Supertest + MongoDB Memory Server.
- **Documentação do Projeto (`docs/`):** Entregáveis das Etapas 1, 2, 3 e Análise de Viabilidade.

## Como Executar Localmente (Modo Rápido sem instalar MongoDB)

### 1. Backend (API com MongoDB em memória + dados de demonstração)
```bash
npm install
npm run dev:memory
```
Contas de demonstração criadas automaticamente:
- **Instrutor:** `prof_caio` / `Password123!`
- **Aluno:** `pablo_aluno` / `Password123!`

### 2. Frontend (React)
Em outro terminal:
```bash
cd frontend
npm install
npm run dev
```
Acesse `http://localhost:5173`.

## Como Executar com Docker (MongoDB persistente)
```bash
cp .env.example .env
docker compose up -d
npm start
```

## Testes Automatizados
```bash
npm test
```
