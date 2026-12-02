# Guia Rápido de GitHub para a Equipe (4 Integrantes)

Repositório oficial do grupo: https://github.com/caifon/Evolu-o-de-Software-26.2

A proposta da disciplina exige **contribuições individuais verificáveis no GitHub** (commits, Pull Requests e code reviews de todos os membros).

## Passo 1: Adicionar os colaboradores e subir a branch `legacy` (Caio)
1. Em https://github.com/caifon/Evolu-o-de-Software-26.2/settings/access, adicione **Matheus Biscaia Ferreira Rodrigues**, **Pablo Enrique Alfaya Perdiz** e **Rodrigo Rangel Biscaia** como colaboradores.
2. Na pasta `e-learn`, envie a branch `legacy` intacta primeiro:
   ```bash
   git push -u origin legacy
   ```

## Passo 2: Dividir os Pull Requests entre os 4 integrantes
Em vez de subir tudo em um único commit na `main`, divida o trabalho em 4 branches para cada integrante abrir um PR e outro membro aprovar:

1. **PR 1 — Caio Roldão de Almeida Fonseca (`feat/core-auth-tests`):**
   - Arquivos: `package.json`, `.env.example`, `.gitignore`, `docker-compose.yml`, `src/config/*`, `src/utils/*`, `src/models/User.js`, `src/repositories/userRepository.js`, `src/services/authService.js`, `src/controllers/authController.js`, `src/routes/authRoutes.js`, `src/middlewares/*`, `src/validators/*`, `src/app.js`, `src/server.js`, `tests/setup.js`, `tests/auth.test.js`.
2. **PR 2 — Pablo Enrique Alfaya Perdiz (`feat/courses-rbac-enrollment`):**
   - Arquivos: `src/models/Course.js`, `src/repositories/courseRepository.js`, `src/services/courseService.js`, `src/controllers/courseController.js`, `src/routes/courseRoutes.js`, `src/routes/apiRouter.js`, `tests/courses.test.js`, `docs/ETAPA1_SISTEMA_LEGADO.md`, `docs/ETAPA2_ENGENHARIA_REVERSA_DEBITO_TECNICO.md`.
3. **PR 3 — Matheus Biscaia Ferreira Rodrigues (`feat/video-lessons-streaming`):**
   - Arquivos: `src/models/Progress.js`, `src/repositories/progressRepository.js`, `src/services/lessonService.js`, `src/controllers/lessonController.js`, `src/devMemoryServer.js`, `uploads/videos/.gitkeep`, `tests/lessons-video.test.js`, `docs/ETAPA3_PLANO_REFATORACAO_E_EVOLUCAO.md`.
4. **PR 4 — Rodrigo Rangel Biscaia (`feat/react-frontend-docs`):**
   - Arquivos: `frontend/*`, `README.md`, `docs/EVIDENCIAS_ANTES_DEPOIS.md`, `docs/VIABILIDADE_E_ANALISE_CRITICA.md`, `docs/ETAPA5_ROTEIRO_APRESENTACAO.md`, `docs/GUIA_GITHUB_EQUIPE.md`.

*(Dica: façam pelo menos 2–3 commits em cada branch e cliquem em **Approve** com um comentário curto no PR de um colega antes de fazer o merge na `main`!)*
