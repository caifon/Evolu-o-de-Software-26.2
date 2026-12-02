# Etapa 3: Plano de Modularização, Atualização Tecnológica e Evolução

**Sistema:** `e-learn` (Modernização para Plataforma de Vídeo-Aulas)  
**Equipe:** Caio Roldão de Almeida Fonseca, Matheus Biscaia Ferreira Rodrigues, Pablo Enrique Alfaya Perdiz e Rodrigo Rangel Biscaia  
**Repositório do Projeto:** https://github.com/caifon/Evolu-o-de-Software-26.2

---

## 1. Plano de Modularização e Melhorias de Legibilidade/Complexidade

Para eliminar o acoplamento entre rotas HTTP, regras de negócio, acesso a banco e templates HTML identificado na Etapa 2, o backend foi reestruturado em **arquitetura em camadas**:

| Camada | Diretório | Responsabilidade |
| :--- | :--- | :--- |
| **Configuração** | `src/config/` | Validação de variáveis de ambiente (`env.js`) e conexão isolada com MongoDB (`database.js`). |
| **Rotas** | `src/routes/` | Definição declarativa de endpoints REST (`/api/v1/*`), middlewares de autenticação, autorização e validação. |
| **Validadores** | `src/validators/` | Schemas `zod` reutilizáveis para entrada HTTP, eliminando blocos repetidos de `validationResult(req)`. |
| **Middlewares** | `src/middlewares/` | Autenticação JWT (`authenticate`), controle de acesso por perfil (`authorize`), upload (`multer`) e tratamento centralizado de erros (`errorHandler`). |
| **Controllers** | `src/controllers/` | Orquestração fina de requisição/resposta HTTP (`req`/`res`), sem regras de negócio nem queries diretas. |
| **Services** | `src/services/` | Regras de negócio puras (autenticação, matrícula idempotente, posse do curso, streaming e progresso). |
| **Repositories** | `src/repositories/` | Encapsulamento das operações Mongoose sobre os modelos. |
| **Models** | `src/models/` | Schemas normalizados (`User`, `Course`, `Progress`) usando referências `ObjectId` em vez de duplicação por strings. |

### Diretrizes de Código Limpo Aplicadas
- Substituição de variáveis globais implícitas e arrays associativos (`var info = []`) por objetos explícitos com `const`/`let`.
- Separação entre criação do app Express (`createApp()`) e inicialização de porta (`server.js`) para viabilizar testes automatizados isolados.
- Funções curtas com *early returns* e erros tipados (`AppError` com HTTP status apropriado: `400`, `401`, `403`, `404`, `409`).
- Eliminação de código morto, `console.log` de depuração e stubs quebrados (como a edição de perfil que sempre retornava erro no legado).

---

## 2. Plano de Atualização Tecnológica

| Aspecto | Versão Legada (2019) | Versão Modernizada | Justificativa |
| :--- | :--- | :--- | :--- |
| **Runtime** | Node.js `9.11.2` | Node.js `20 LTS` | Suporte ativo de segurança, performance V8 e recursos modernos de JS (`async/await`, optional chaining). |
| **Gestão de Dependências** | Versões `"*"` e `http-errors` ausente | Versões semânticas travadas e auditadas | Reprodutibilidade de build e eliminação das 24 vulnerabilidades reportadas pelo `npm audit`. |
| **Autenticação** | Sessão em memória + Passport + `connect-flash` | JWT (`jsonwebtoken`) + RBAC por middleware | Autenticação *stateless* compatível com SPA React e clientes móveis. |
| **Validação** | `express-validator` v5 legado | `zod` + middleware genérico | Validação tipada, concisa e com mensagens padronizadas em JSON. |
| **Frontend** | Templates EJS acoplados + jQuery + Bootstrap | SPA em **React + Vite** | Separação total entre cliente e servidor, melhor UX, componentização e estado reativo. |
| **Módulo de Aulas** | Apenas texto (`lesson_body`) | **Vídeo-aulas** (Upload/Streaming `HTTP 206` ou URL externa) + Progresso | Evolução funcional para atender ao domínio de cursinho/hospedagem de vídeo-aulas. |
| **Testes** | Inexistentes | **Jest + Supertest + MongoDB Memory Server** | Cobertura de regressão antes e após a refatoração. |

---

## 3. Estratégia de Evolução Futura (Roadmap Pós-Entrega)

1. **Armazenamento de Mídia em Nuvem (Object Storage):** Migrar o armazenamento local em disco (`uploads/videos/`) para **AWS S3, Cloudflare R2 ou MinIO** usando *Presigned URLs*, evitando gargalo de disco e banda no servidor Node.js.
2. **Transcodificação e Streaming Adaptativo (HLS):** Processar vídeos enviados via fila assíncrona (BullMQ + Redis + FFmpeg) gerando segmentos `.m3u8`/`.ts` em múltiplas resoluções (480p, 720p, 1080p) servidos via CDN.
3. **Quebra Modular / Microsserviços:** Caso o volume de acessos cresça, extrair o domínio de **ingestão e streaming de vídeo** para um serviço dedicado independente da API principal de catálogo/matrículas.
4. **Banco Relacional ou Cache:** Introduzir **Redis** para cache de catálogo público/sessões e avaliar migração para **PostgreSQL (Prisma)** caso haja necessidade de transações financeiras (pagamentos/assinaturas) com consistência ACID forte.
5. **Observabilidade e CI/CD:** Adicionar logs estruturados (`pino`), métricas Prometheus e pipeline no GitHub Actions executando lint e testes a cada Pull Request.

---

## 4. Divisão Sugerida de Pull Requests entre os Integrantes (GitHub)

Para comprovar a participação individual exigida pelas regras da disciplina no repositório https://github.com/caifon/Evolu-o-de-Software-26.2:
- **Caio Roldão de Almeida Fonseca (`feat/core-auth-tests`):** Configuração segura (`env`, `database`), modelo `User`, autenticação JWT, edição de perfil e suíte de testes de regressão.
- **Pablo Enrique Alfaya Perdiz (`feat/courses-rbac-enrollment`):** Modelos normalizados (`Course`), CRUD de cursos com RBAC de posse, matrícula idempotente, testes de cursos e docs das Etapas 1 e 2.
- **Matheus Biscaia Ferreira Rodrigues (`feat/video-lessons-streaming`):** Modelo `Progress`, módulo de vídeo-aulas, upload com `multer`, streaming `HTTP 206 Partial Content`, testes de vídeo e plano de evolução.
- **Rodrigo Rangel Biscaia (`feat/react-frontend-docs`):** Aplicação React em `frontend/` (catálogo, detalhes, player de vídeo-aulas, dashboards) e documentação de viabilidade/apresentação.
