# Etapa 5: Roteiro de Apresentação e Demonstração (10 a 15 minutos)

**Equipe:** Caio Roldão de Almeida Fonseca, Matheus Biscaia Ferreira Rodrigues, Pablo Enrique Alfaya Perdiz e Rodrigo Rangel Biscaia  
**Tempo Alvo:** 12 minutos (margem segura entre 10 e 15 min)

---

## Distribuição de Tempo e Falas

### 1. Contextualização e Escolha do Legado (2 min) — Caio Roldão de Almeida Fonseca
- **O que mostrar:** Slide com Ficha Técnica do `emastra/e-learn` (2019, Node 9.11.2, Express + EJS + Passport + Mongoose).
- **Fala-chave:** "Escolhemos o `e-learn`, uma plataforma educacional monolítica de 2019 onde instrutores criavam cursos e alunos liam aulas em texto. Escolhemos esse legado por ter domínio claro de cursinho e débitos técnicos reais, e nossa meta foi refatorar o backend Node.js, evoluir o produto para suportar vídeo-aulas e modernizar o frontend para React."

### 2. Engenharia Reversa e Débito Técnico (2,5 min) — Pablo Enrique Alfaya Perdiz
- **O que mostrar:** Diagrama do monolito antigo + tabela de problemas reais encontrados no código.
- **Fala-chave:**
  - "Na engenharia reversa, mapeamos 6 requisitos funcionais e identificamos débitos severos:"
  - **Segurança:** segredo de sessão hardcoded em `app.js`, rotas de instrutor sem verificação de perfil/dono, e falha de IDOR na matrícula aceitando `student_username` do corpo da requisição.
  - **Qualidade e Bugs:** variáveis globais implícitas em `models/course.js`, edição de perfil quebrada (stub que só retornava erro), zero testes e **24 vulnerabilidades** no `npm audit` (além de Mongoose 5 incompatível com MongoDB 7).

### 3. Refatoração, Testes e Evolução para Vídeo-Aulas (3 min) — Matheus Biscaia Ferreira Rodrigues
- **O que mostrar:** Estrutura em camadas (`src/routes → controllers → services → repositories`), comparativo "Antes vs. Depois" e resultado do `npm test` no terminal (3 suítes, 6 testes passando, 0 vulnerabilidades).
- **Fala-chave:**
  - "Seguindo Feathers e Fowler, criamos testes automatizados com Jest, Supertest e MongoDB em memória."
  - "Extraímos `createApp()` para testabilidade, aplicamos JWT + RBAC, corrigimos o perfil e evoluímos o modelo `Lesson` para suportar vídeo-aulas via upload (`multer` + streaming `HTTP 206 Partial Content`) ou URL externa, além de tracking de progresso."

### 4. Demonstração Prática Comparativa (3,5 min) — Rodrigo Rangel Biscaia (+ equipe)
- **Parte A — Versão Legada (vídeo curto gravado ou branch `legacy`, ~45s):**
  - Mostrar prints ou vídeo curto da interface antiga em EJS (template residual de eventos/hotel, aula só em texto, erro fixo ao tentar editar perfil).
- **Parte B — Versão Refatorada Ao Vivo (~2m45s):**
  1. Subir backend (`npm run dev:memory`) e frontend (`cd frontend && npm run dev`).
  2. Mostrar catálogo React com busca funcionando.
  3. Logar como **Instrutor** (`prof_caio` / `Password123!`), criar curso ou adicionar uma nova vídeo-aula (upload MP4 ou link YouTube).
  4. Logar como **Aluno** (`pablo_aluno` / `Password123!`), matricular-se no curso, abrir o player de vídeo-aula, marcar aula como concluída e mostrar a barra de progresso atualizando.
  5. Abrir "Meu Perfil" e salvar uma alteração mostrando que o stub quebrado do legado foi corrigido.

### 5. Viabilidade, Riscos, Evolução Futura e Conclusão (1 min) — Caio Fonseca
- **O que mostrar:** Slide de Roadmap Futuro (S3/R2 + FFmpeg HLS + CI/CD) e Matriz de Riscos.
- **Fala-chave:** "Para produção real, o próximo passo é mover o armazenamento local de vídeos para Object Storage com transcodificação HLS. Entregamos um sistema seguro, testado, com 0 vulnerabilidades e arquitetura pronta para crescer."

---

## Checklist Antes de Apresentar
- [ ] Rodar `npm test` em `e-learn/` e deixar o terminal pronto para mostrar.
- [ ] Ter um arquivo `.mp4` pequeno (5–15 segundos) separado na pasta para testar upload ao vivo.
- [ ] Conferir se as contas demo sobem via `npm run dev:memory` (não precisa nem do Docker aberto se estiver com pressa!).
