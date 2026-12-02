# Análise de Viabilidade e Análise Crítica

**Projeto:** Evolução e Modernização do Sistema Legado `e-learn`  
**Equipe:** Caio Roldão de Almeida Fonseca, Matheus Biscaia Ferreira Rodrigues, Pablo Enrique Alfaya Perdiz e Rodrigo Rangel Biscaia

---

## 1. Visão de Negócio

- **Problema do Legado:** O sistema original limitava-se a aulas exclusivamente em texto, tinha falhas graves de segurança (qualquer usuário autenticado podia acessar endpoints administrativos de instrutor e matricular terceiros), perfil de edição inoperante e interface rígida gerada no servidor com aparência residual de template de eventos.
- **Valor Gerado com a Modernização:**
  - **Viabilidade de Produto (Cursinho/EdTech):** Ao suportar vídeo-aulas (upload com streaming nativo ou vínculo externo) e acompanhamento percentual de progresso do aluno, o sistema passa a atender casos reais de uso de plataformas de ensino.
  - **Escalabilidade de Times e Canais:** A transformação do monolito EJS em **API REST padronizada + SPA React** permite que múltiplos canais (web, mobile ou integrações externas) consumam os mesmos serviços sem duplicar lógica de negócio.
  - **Redução de Custo de Manutenção:** A introdução de testes automatizados e camadas bem definidas reduz drasticamente o tempo para corrigir defeitos e adicionar novos recursos.

---

## 2. Estimativa de Prazo e Esforço (Contexto Acadêmico vs. Real)

| Fase | Escopo | Esforço Estimado (4 devs) |
| :--- | :--- | :--- |
| **Fase 1** | Levantamento, engenharia reversa e diagnóstico de débito técnico | 1 semana |
| **Fase 2** | Testes de regressão + refatoração do backend Node.js + módulo de vídeo-aulas | 1,5 semana |
| **Fase 3** | Desenvolvimento da SPA React + integração completa | 1,5 semana |
| **Fase 4** | Testes integrados, validação comparativa e documentação técnica | 1 semana |

*Nota crítica:* Em ambiente corporativo real com base de usuários ativa, a migração seria recomendada de forma incremental (*Strangler Fig*), mantendo o sistema antigo em paralelo enquanto módulos críticos são migrados um a um. No contexto deste projeto acadêmico, optou-se pela refatoração direta do backend em camadas com cobertura de testes e substituição completa da camada de visualização EJS por React.

---

## 3. Análise de Riscos e Mitigações

| Risco | Probabilidade | Impacto | Mitigação Aplicada |
| :--- | :---: | :---: | :--- |
| **Quebra de funcionalidades existentes durante a refatoração** | Alta | Alto | Criação prévia de testes de regressão automatizados (Jest + Supertest) antes e durante a reestruturação (*Feathers*). |
| **Falhas de autorização (IDOR / escalonamento de privilégio)** | Alta (no legado) | Crítico | Substituição de checagem genérica por RBAC explícito (`instructor` vs `student`) e validação de posse do curso no Service. |
| **Sobrecarga de disco/rede com arquivos de vídeo locais** | Média | Alto | Validação de MIME type e limite de tamanho no upload (`multer`), uso de streaming em *chunks* (`HTTP 206`) e roadmap para Object Storage (S3/R2). |
| **Dessincronização de dados entre coleções** | Alta (no legado) | Médio | Normalização com `ObjectId` em vez de replicar títulos de cursos dentro de `Student` e `Instructor`. |
| **Divergência entre ambiente de desenvolvimento dos 4 membros** | Média | Médio | Uso de Node 20 LTS, `.env.example`, Docker Compose para MongoDB e `mongodb-memory-server` nos testes automatizados. |
