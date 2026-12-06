# Etapa 5: Roteiro de Apresentação (Falas Naturais — 10 a 15 min)

**Equipe:** Caio Roldão de Almeida Fonseca, Matheus Biscaia Ferreira Rodrigues, Pablo Enrique Alfaya Perdiz e Rodrigo Rangel Biscaia

---

## 1. Caio — Slides 1, 2 e 3 (~2 min 30 s)

### Slide 1 — Capa
> *"Boa tarde, professor e pessoal. Hoje a gente vai mostrar como pegamos um sistema educacional bem antigo, cheio de problemas de estrutura e segurança, e transformamos ele numa plataforma de vídeo-aulas moderna, com API em Node.js e interface em React. O grupo sou eu, Caio, o Matheus, o Rodrigo e o Pablo — a gente dividiu assim: eu, Matheus e Rodrigo vamos explicar o diagnóstico e a arquitetura nos slides, e o Pablo vai mostrar tudo na prática, rodando o código, os testes e o sistema ao vivo."*

### Slide 2 — O Sistema Legado Escolhido (`emastra/e-learn`)
> *"Pra começar, a gente escolheu um projeto real do GitHub chamado `e-learn`, lá de 2019. A ideia dele era ser um portal simples de ensino: o instrutor cria um curso, joga umas aulas dentro, e o aluno se matricula pra estudar.*
> *Só que por baixo dos panos ele era um monolito bem típico daquela época: Node 9, Express, Mongoose, sessão no Passport e tudo sendo renderizado direto no servidor com EJS e jQuery.*
> *A gente escolheu ele justamente porque fazia sentido transformar num estilo 'cursinho online' com vídeo-aulas, tinha dois perfis bem claros — aluno e instrutor — e, quando abrimos o código, vimos que tinha bastante débito técnico real pra consertar."*

### Slide 3 — Engenharia Reversa e Requisitos Mapeados
> *"Como o repositório original tinha só um README de 4 linhas, a primeira coisa foi fazer engenharia reversa lendo as rotas e as telas EJS pra entender o que o sistema realmente fazia. Aí mapeamos seis requisitos principais: cadastro e login, catálogo de cursos, criação/edição de cursos pelo instrutor, criação de aulas, matrícula do aluno e edição de perfil — que a gente descobriu depois que nem funcionava, tava quebrada.*
> *Nesse diagrama da direita dá pra ver o problema clássico: o navegador pedia uma página e a rota do Express fazia tudo ao mesmo tempo — validava formulário, ia no MongoDB e já cuspia o HTML pronto. Zero separação de camadas."*

---

## 2. Matheus — Slides 4, 5 e 6 (~2 min 45 s)

### Slide 4 — Diagnóstico de Débito Técnico
> *"Quando fomos olhar o código mais de perto, achamos coisa pesada em três frentes.*
> *Na parte de segurança: a senha secreta da sessão estava escrita direto no código do `app.js`, qualquer usuário logado conseguia acessar rota de instrutor sem checar se era dono do curso, e na matrícula tinha uma falha clássica de IDOR — o backend confiava no `student_username` que vinha do formulário. Ou seja, um aluno podia alterar a requisição e matricular outra pessoa no lugar dele.*
> *Nos bugs e code smells: tinha variáveis sendo criadas sem `let` nem `const`, vazando pro escopo global; uma condição de corrida no cadastro que salvava o usuário antes do perfil; e um detalhe bem engraçado de código copiado: os dashboards de aluno e instrutor eram idênticos e tinham até classe CSS chamada `hotel`, porque o autor copiou de um template de hotelaria e esqueceu lá.*
> *Pra fechar, na parte de qualidade: zero testes automatizados, o `npm audit` apontou 24 vulnerabilidades — 8 altas e 5 críticas — e o Mongoose 5 antigo nem conseguia conversar com um MongoDB 7 atual."*

### Slide 5 — Estratégia de Refatoração e Testes
> *"Pra não sair quebrando tudo no escuro, seguimos a ideia do Feathers e do Fowler: primeiro garantir teste. Só que o `app.js` antigo já conectava no banco e abria a porta 3000 assim que você importava o arquivo. Então criamos uma 'costura', extraindo uma função `createApp()`, e subimos uma suíte com Jest, Supertest e MongoDB em memória.*
> *Com essa rede de segurança, atualizamos pro Node 20 LTS — zerando aquelas 24 vulnerabilidades — e quebramos o monolito nessas 7 camadas que estão no slide: rotas, validação com Zod, middlewares de JWT e permissão por perfil, controllers, services e repositories. Hoje, todos os 13 testes das 3 suítes passam direto."*

### Slide 6 — Evolução Funcional: Hospedagem de Vídeo-Aulas
> *"E além de limpar o código, a gente evoluiu a proposta do sistema. No legado, uma aula era literalmente um texto jogado na tela (`lesson_body`).*
> *Na nossa versão, transformamos em plataforma de vídeo-aulas de verdade: o instrutor pode subir um arquivo `.mp4` ou `.webm` via `multer`, colocar um link externo tipo YouTube, ou manter texto. Pros vídeos hospedados no servidor, implementamos streaming por pedaços com HTTP 206 Partial Content — assim o aluno consegue clicar na barra do player pra pular pra metade do vídeo sem travar o download inteiro. E também criamos a coleção `Progress` no banco pra marcar aula concluída e calcular a porcentagem do curso."*

---

## 3. Rodrigo (Parte 1) — Slide 7 (~45 s)

### Slide 7 — Modernização do Frontend em React 18
> *"Com o backend virando uma API REST limpa, não fazia mais sentido deixar o servidor gerando HTML com EJS. Então a gente desacoplou tudo criando um frontend novo em React 18 com Vite na pasta `frontend/`.*
> *Nele temos o catálogo inicial com busca em tempo real por título ou assunto, um painel só pro instrutor criar cursos e subir vídeo-aulas, um painel pro aluno acompanhar a barra de progresso e o componente `VideoPlayer.jsx`, que já conversa direto com o streaming da API. Agora o Pablo vai sair dos slides e mostrar isso tudo funcionando na prática."*

---

## 4. Pablo — Demonstração Prática: Código, Testes e App (Slides 8 e 9 — ~4 min 30 s)

### Slide 8 + VS Code/GitHub — Código Antes vs. Depois (~1 min 15 s)
> *"Bom, pegando o gancho, deixa eu mostrar direto no código essa diferença que o pessoal explicou. No Slide 8 tem três exemplos bem claros do que a gente consertou:*
> *Primeiro, lá na branch `legacy`, em `models/course.js`, o método `addLesson` criava variável global sem querer. Na nossa branch `main`, dentro de `lessonService.js`, além de organizar o escopo, ele checa se o curso existe e se o instrutor é realmente o dono — se não for, já barra com erro 403.*
> *Segundo, na matrícula: antes `routes/students.js` usava `$push` e deixava o mesmo aluno se matricular dez vezes seguidas. Agora o `courseRepository.js` pega o ID direto do token JWT e usa `$addToSet`, que nunca duplica.*
> *E terceiro, a edição de perfil: no legado, a rota em `routes/users.js` era literalmente um stub que ignorava os dados e sempre devolvia mensagem de erro. No `authService.js`, a gente implementou de verdade, validando com Zod."*

### Terminal — Testes Antes vs. Depois (~1 min)
> *"Agora a parte dos testes. No código legado, se você olhasse o `package.json` e rodasse `npm test`, ele só imprimia `no test specified` e falhava — não tinha um teste sequer.*
> *Aqui na versão nova, vou rodar `npm test` no terminal..."* *(executar `npm test`)* *"...ele sobe um MongoDB em memória na hora, testa cadastro, login, bloqueio de aluno tentando criar curso, upload de vídeo MP4, streaming HTTP 206 e conclusão de aula. Deu aí: 3 suítes e todos os 13 testes passando."*

### Slide 9 + Navegador — App Antes vs. Depois (~2 min 15 s)
> *"Pra fechar a demonstração, no legado a gente tinha essa tela EJS antiga com visual de template de evento, aula só em texto e perfil quebrado (mostrar vídeo curto ou prints).*
> *Agora olha o sistema novo rodando com o backend em memória (`npm run dev:memory`) e o React (`npm run dev`):"*
> 1. **Catálogo:** *"Aqui qualquer visitante já vê os cursos e pode filtrar na busca, por exemplo por 'React' ou 'Node'."*
> 2. **Visão do Instrutor:** *"Vou entrar como o instrutor `prof_caio`. No painel dele eu consigo criar curso e entrar em um curso pra publicar uma nova vídeo-aula — seja colando um link ou subindo um arquivo MP4."*
> 3. **Visão do Aluno:** *"Agora troco pro aluno `pablo_aluno`. Vou me matricular no curso, abrir o player de vídeo-aula, clicar em 'Marcar como Concluída' — repara que a barra de progresso já sobe na hora — e aqui em 'Meu Perfil' eu consigo editar e salvar o nome sem aquele erro antigo."*

---

## 5. Rodrigo (Parte 2) — Slides 10 e 11 (~1 min 30 s)

### Slide 10 — Viabilidade, Riscos e Roadmap Futuro
> *"Pra encerrar, olhando pro projeto como um produto real: a modernização tirou um projeto acadêmico limitado a texto e transformou numa base de plataforma de ensino de verdade — e como virou API REST, amanhã mesmo daria pra plugar um aplicativo mobile sem reescrever regra de negócio.*
> *Os riscos que poderiam quebrar o sistema — como regressão na refatoração, falha de acesso ou alguém subir um arquivo gigante travando o servidor — a gente segurou com os testes, com JWT + RBAC e com limite de upload e streaming por chunks. Pensando no próximo passo pra produção em escala, a ideia seria tirar os vídeos do disco local e jogar pra um S3 ou Cloudflare R2, com transcodificação HLS via FFmpeg e uma esteira de CI/CD no GitHub Actions."*

### Slide 11 — Conclusão e Contribuição no GitHub
> *"No geral, os números resumem bem o trabalho: fomos de 24 vulnerabilidades pra zero, de zero testes pra 13 testes de integração passando, e entregamos arquitetura em camadas, React e vídeo-aulas funcionando. Todo o processo tá lá no nosso GitHub, com a branch `legacy` intacta pra comparação e os 4 Pull Requests revisados entre os integrantes. É isso, obrigado!"*
