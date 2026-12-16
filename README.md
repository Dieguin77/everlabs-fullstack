<div align="center">

# Task Manager — Kanban Board Fullstack

**Sistema completo de gestão de tarefas com quadro Kanban, autenticação JWT, upload de arquivos e arquitetura limpa.**

[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=flat-square&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white)](https://docker.com/)
[![Swagger](https://img.shields.io/badge/Swagger-API_Docs-85EA2D?style=flat-square&logo=swagger&logoColor=black)](https://swagger.io/)

</div>

---

## 🔗 Demo ao vivo

**App:** https://everlabs-fullstack.vercel.app
**API:** https://everlabs-fullstack.onrender.com/api-docs

**Login de demonstração:**
```
Email: admin@demo.com
Senha: demo12345
```

> ⚠️ Hospedado em planos gratuitos: a API "dorme" após 15 min de inatividade e a primeira requisição pode levar **até cerca de 1 minuto** para acordar. O app dispara um aquecimento ao abrir e, no login, mostra um aviso ("servidor acordando") e tenta de novo sozinho por até ~90 s. Arquivos anexados em tarefas não persistem entre deploys (disco efêmero do free tier).

[![Verificação diária da demo](https://github.com/Dieguin77/everlabs-fullstack/actions/workflows/keep-alive.yml/badge.svg)](https://github.com/Dieguin77/everlabs-fullstack/actions/workflows/keep-alive.yml)

**Última verificação manual:** 04/11/2026 — ✅ `npm run check:demo` passou (7 de 7). Partida a frio medida: `/health` respondeu em ~12 s depois de 17 min sem acesso, e em menos de 1 s com o servidor acordado. Atualize esta linha quando verificar de novo.

**Verificar a demo de ponta a ponta** (acorda o backend, testa o banco, faz login com a conta demo e confere o site; precisa de Node 18+, sem instalar nada):

```bash
npm run check:demo
```

O `check:demo` termina com código 0 se tudo funciona e 1 se algo falha, e diz qual etapa quebrou. Um workflow do GitHub Actions ([`keep-alive.yml`](.github/workflows/keep-alive.yml)) roda a mesma verificação todos os dias; isso também gera atividade no banco, o que evita a pausa do projeto gratuito do Supabase.

**Popular o quadro da demo** com tarefas de exemplo (usa a API do próprio app, só cria o que falta e nunca duplica): `npm run seed:demo`. Com `-- --dry-run` mostra o plano sem gravar nada, e com `-- --remove` apaga só as tarefas de exemplo.

---

## Sobre o projeto

Aplicação fullstack de gerenciamento de tarefas no estilo Kanban/SCRUM. O projeto foi construído com foco em boas práticas de engenharia: **Clean Architecture**, **SOLID**, **injeção de dependências** e **testes unitários** no backend.

O backend expõe uma API RESTful documentada com Swagger, e o frontend consome essa API com gerenciamento de estado via Redux Toolkit. Todo o ambiente roda com um único comando via Docker Compose.

---

## Funcionalidades

### Autenticação e Perfis
- Login e logout com **JWT**
- Dois perfis de acesso: **Admin** e **User**
- Middleware de autorização baseado em roles
- O cadastro público só cria contas **User**; a conta de demonstração não troca a própria senha nem cria administradores

### Gestão de Tarefas (Admin)
- Criar, listar e excluir tarefas pela interface (a edição de todos os campos está na API)
- Atribuição de responsáveis, prioridade (0–10) e datas
- Sistema de **tags/etiquetas**
- **Arquivos anexos** (imagem, PDF, Word, Excel, TXT ou CSV, até 10 MB), baixados só com login

### Quadro Kanban (User)
- Drag-and-drop nativo (sem dependência externa) entre colunas
- Status: `TODO` → `IN_PROGRESS` → `REVIEW` → `DONE`
- Comentários e ocorrências por tarefa

### Permissões

| Ação | Admin | User |
|------|:-----:|:----:|
| Criar/editar/excluir tarefas | ✅ | ❌ |
| Atualizar status | ✅ | ✅ (próprias) |
| Adicionar comentários | ✅ | ✅ (próprias) |
| Upload de arquivos | ✅ | ✅ (próprias) |
| Etiquetar tarefas | ✅ | ✅ (próprias) |
| Criar etiquetas | ✅ | ❌ |

---

## Stack tecnológica

### Backend
| Tecnologia | Uso |
|-----------|-----|
| Node.js + Express | Runtime e framework HTTP |
| TypeScript | Tipagem estática em todo o projeto |
| Prisma ORM | Acesso ao banco de dados com type-safety |
| PostgreSQL | Banco de dados relacional |
| JWT | Autenticação stateless |
| Zod | Validação de schemas na camada HTTP |
| TSyringe | Injeção de dependências (IoC container) |
| Vitest | Testes unitários |
| Swagger/OpenAPI | Documentação interativa da API |

### Frontend
| Tecnologia | Uso |
|-----------|-----|
| React 18 | Biblioteca de interface |
| TypeScript | Tipagem de componentes, hooks e store |
| Redux Toolkit | Gerenciamento de estado global |
| Vite | Build tool e dev server |
| CSS puro | Um arquivo por componente, com o tema em variáveis CSS |

### DevOps
| Tecnologia | Uso |
|-----------|-----|
| Docker + Docker Compose | Containerização de backend e frontend |
| Nginx | Serve o build do React em produção |

---

## Arquitetura

O backend segue **Clean Architecture**, separando regras de negócio de detalhes de infraestrutura:

```
backend/src/
├── domain/               # Núcleo da aplicação — sem dependências externas
│   ├── entities/         # Interfaces e tipos de domínio
│   ├── repositories/     # Contratos (interfaces) de acesso a dados
│   ├── providers/        # Contratos de serviços externos
│   └── useCases/         # Casos de uso: lógica de negócio pura
│
├── infra/                # Implementações concretas
│   ├── database/         # Repositórios Prisma (implementam domain/repositories)
│   ├── http/             # Controllers, rotas, middlewares
│   └── providers/        # Serviços: upload de arquivos, hash, etc.
│
└── shared/
    ├── container/        # Registro de dependências (TSyringe)
    └── errors/           # Classes de erro padronizadas
```

Esse modelo permite, por exemplo, **trocar o banco de dados** (feito com PostgreSQL) apenas substituindo a implementação do repositório, sem tocar nos casos de uso.

---

## Como rodar

### Com Docker (recomendado)

```bash
git clone https://github.com/Dieguin77/everlabs-fullstack.git
cd everlabs-fullstack
docker-compose up --build
```

| Serviço | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:3333 |
| Swagger Docs | http://localhost:3333/api-docs |

### Localmente

Requer um PostgreSQL rodando (local, Docker avulso, ou uma instância gratuita no Supabase/Neon).

**Backend:**
```bash
cd backend
npm install
cp .env.example .env   # ajuste DATABASE_URL para seu Postgres
npx prisma migrate dev
npx prisma db seed     # cria o usuário admin@demo.com / demo12345
npm run dev
```

**Frontend:**
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

---

## API — Principais endpoints

| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/api/users` | Criar usuário |
| `POST` | `/api/users/authenticate` | Login (retorna JWT) |
| `GET` | `/api/users/me` | Perfil autenticado |
| `GET` | `/api/tasks` | Listar tarefas |
| `POST` | `/api/tasks` | Criar tarefa (Admin) |
| `PATCH` | `/api/tasks/:id/status` | Atualizar status |
| `POST` | `/api/tasks/:id/comments` | Adicionar comentário |
| `POST` | `/api/files/tasks/:id` | Upload de arquivo |
| `GET` | `/api/tags` | Listar tags |
| `GET` | `/health` | Processo no ar (não toca no banco; usado para acordar o servidor) |
| `GET` | `/health/db` | `200` se o banco responde, `503` se está fora ou lento |

Todas as rotas protegidas exigem o header:
```
Authorization: Bearer <token>
```

A documentação completa e interativa está disponível no Swagger em `http://localhost:3333/api-docs`.

---

## Testes

```bash
cd backend

# Rodar todos os testes
npm test

# Com relatório de cobertura
npm run test:coverage

# Modo watch
npm run test:watch
```

**Frontend** (não há testes automatizados; as verificações são o lint e o build):

```bash
cd frontend
npm run lint    # ESLint com a configuração padrão do Vite + React + TypeScript
npm run build   # checagem de tipos (tsc) e build de produção
```

---

## Variáveis de ambiente

**Backend** (`backend/.env`):
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/everlabs?schema=public"
DIRECT_URL="postgresql://postgres:postgres@localhost:5432/everlabs?schema=public"
JWT_SECRET="sua-chave-secreta"   # obrigatória em produção: um valor longo e aleatório
JWT_EXPIRES_IN="7d"
PORT=3333
```

Em produção (Supabase), `DATABASE_URL` usa o pooler na porta 6543 e `DIRECT_URL` o pooler em modo sessão na porta 5432 (as migrations usam esta). Se a URL não trouxer `connect_timeout`, `pool_timeout` ou `connection_limit`, o backend aplica valores que fazem falhar rápido (8 s, 8 s e 5 conexões) e liga `pgbouncer=true` na porta 6543. Valores presentes na URL sempre prevalecem.

Sem `JWT_SECRET`, a API sorteia um segredo ao iniciar: ninguém consegue forjar um login, mas todos precisam entrar de novo a cada reinício. `DEMO_ACCOUNT_EMAIL` (padrão `admin@demo.com`) define a conta protegida; deixe vazia para desligar a proteção.

**Frontend** (`frontend/.env`):
```env
VITE_API_URL=http://localhost:3333/api
```

---

## Solução de problemas (demo ao vivo)

Comece por `npm run check:demo`: ele mostra qual etapa falha.

| Sintoma | Causa provável | O que fazer |
|---------|----------------|-------------|
| Primeiro acesso demora até ~1 min | O Render gratuito dormiu | Normal. O app avisa e tenta de novo sozinho. |
| `/health` responde, mas `/health/db` e o login devolvem `503` | Banco inacessível: projeto **Supabase pausado** (o plano gratuito pausa após 7 dias com pouca atividade) ou `DATABASE_URL`/`DIRECT_URL` incorretas | No painel do Supabase, restaure o projeto (**Restore project**) e confira as strings de conexão do pooler. Depois reinicie o serviço no Render. |
| Nada responde por mais de 1–2 min, nem `/health` | Serviço do Render suspenso, com deploy falho ou sem horas gratuitas (750 h/mês por workspace) | No painel do Render, veja **Events** e **Logs** e faça **Manual Deploy**. |
| Logs com `P1001` ou `tenant/user not found` | O Prisma não alcança o banco (projeto pausado ou removido, ou URL errada) | Mesma correção da linha do banco. |
| Login devolve `401` | A conta demo não existe no banco | O seed roda em segundo plano a cada inicialização; reinicie o serviço ou rode `npx prisma db seed` com a `DIRECT_URL` correta. |

**Caso de 04/11/2026.** O backend parou de responder: o domínio do projeto Supabase não resolvia e o pooler devolvia `tenant/user not found` (o painel confirmou: projeto pausado por inatividade; bastou retomá-lo em **Resume project**, e os dados estavam intactos). Como o contêiner rodava `prisma migrate deploy` antes de iniciar o servidor, a porta nunca abria e toda requisição ficava sem resposta. Agora o servidor abre a porta imediatamente e roda migrations e seed em segundo plano; com o banco fora, a API responde `503` com mensagem clara em poucos segundos em vez de travar.

**Prevenção.** O workflow diário `keep-alive.yml` gera atividade no banco. O GitHub desativa workflows agendados de repositórios públicos após 60 dias sem atividade no repositório: se isso acontecer, ative-o de novo em **Actions → Keep demo alive → Enable workflow** (ou `gh workflow enable keep-alive.yml`). Qualquer commit reinicia a contagem.

---

## Criando o primeiro usuário Admin

O jeito mais simples é rodar o seed, que cria `admin@demo.com` / `demo12345`:

```bash
cd backend
npx prisma db seed
```

A API não cria administradores sem login. Um administrador que não seja a conta de demonstração pode criar outro em `POST /api/users` com `"role": "ADMIN"`; o primeiro deles se cria direto no banco (por exemplo com `npx prisma studio`, mudando o `role` de um usuário).

---

## Decisões técnicas

**Clean Architecture** — A separação entre `domain` e `infra` mantém os casos de uso independentes de banco de dados, framework e qualquer detalhe externo. Isso facilita testes e evolução do sistema.

**TSyringe (IoC Container)** — A inversão de controle permite injetar implementações concretas nos casos de uso sem acoplamento. Trocar a implementação de um repositório ou provider não exige alterar nenhuma regra de negócio.

**Redux Toolkit** — Escolhido pela previsibilidade e ferramentas de debug (Redux DevTools). Autenticação e tarefas ficam no store, com thunks; comentários, anexos e etiquetas são buscados pelo próprio componente.

**Drag-and-drop nativo** — Implementado com a API HTML5 Drag and Drop, sem bibliotecas externas. Reduz bundle size e dá controle total sobre o comportamento.

**PostgreSQL** — Usado tanto localmente (via Docker Compose) quanto em produção, para manter paridade entre ambientes. A Clean Architecture torna a troca de banco (ex.: MySQL) uma mudança isolada na camada de repositório.

## Licença

MIT. Veja o arquivo [LICENSE](LICENSE).

---

<div align="center">

Desenvolvido por **[Diego Batista](https://github.com/Dieguin77)**

</div>
