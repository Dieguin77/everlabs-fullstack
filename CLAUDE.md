# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Quadro Kanban fullstack (demo pública de portfólio): API Express + Prisma/PostgreSQL em `backend/`, React + Redux Toolkit + Vite em `frontend/`. A interface, as mensagens de erro e a documentação são em pt-BR.

## Antes de rodar qualquer coisa

- `main` vai para produção: o Render (API) e a Vercel (site) publicam a partir dela; o banco é Supabase.
- Confira para onde apontam `DATABASE_URL`/`DIRECT_URL` do `backend/.env`. Se for o banco de produção, não rode `prisma migrate`, `db seed` nem o servidor local contra ele. Dados de produção só se alteram pela API pública (`npm run seed:demo -- --dry-run` primeiro).

## Comandos

São dois pacotes independentes (sem workspaces): rode `npm` dentro de `backend/` ou `frontend/`.

```bash
# backend/
npm run dev                 # tsx watch src/server.ts (porta 3333, Swagger em /api-docs)
npm test                    # vitest run
npx vitest run src/domain/useCases/__tests__/CreateTaskUseCase.spec.ts   # um arquivo
npx vitest run -t "parte do nome do teste"                               # um teste
npm run build               # tsup -> dist/ (não faz checagem de tipos)
npx tsc --noEmit            # checagem de tipos; já acusa erros antigos, compare antes/depois
npx prisma migrate dev      # nova migration (só em banco local)
npx prisma db seed          # cria o admin de demonstração (ver README)

# frontend/
npm run dev                 # Vite (porta 5173)
npm run lint                # ESLint, --max-warnings 0
npm run build               # tsc + vite build (é a checagem de tipos do frontend; não há testes)

# raiz
npm run check:demo                  # verifica a demo publicada de ponta a ponta
npm run seed:demo -- --dry-run      # tarefas de exemplo na demo (--remove apaga só elas)

docker-compose up --build           # Postgres + API + site em nginx (:5173)
```

Não há CI. O único workflow (`.github/workflows/keep-alive.yml`) roda `check:demo` uma vez por dia, também para o Supabase não pausar.

## Arquitetura do backend

- Camadas: `domain/` (entidades, contratos de repositório, casos de uso), `infra/` (Prisma, HTTP, hash), `shared/` (container, `AppError`, `validate`). Alias de importação: `@/` = `src/`.
- Injeção com TSyringe por token de texto (`'TasksRepository'`, `'HashProvider'`…), registrados em `shared/container/index.ts`. Controllers usam `container.resolve`.
- A separação não é uniforme: vários métodos de `TasksController` e `UsersController` falam direto com o Prisma. Ao mudar uma regra de tarefa ou usuário, procure no controller **e** no caso de uso.
- Rotas: `routes/index.ts` monta tudo sob `/api`. `commentsRouter` é montado em `/`, por isso a autenticação dele vai em cada rota.
- Toda rota que entrega dados de uma tarefa (detalhe, comentários, anexos, etiquetas) confere se quem pede é admin ou o responsável.
- Erros (`middlewares/error.ts`): `AppError` → status dele; `ZodError` → 400; erros do multer e de JSON → 4xx; banco inacessível → 503; qualquer outra coisa → 500. Para responder 4xx, lance `AppError`, com mensagem em pt-BR.
- Entrada validada com Zod 4 nas rotas (`shared/middlewares/validate.ts`, schemas em `infra/http/schemas/`).
- Segurança que não pode regredir (há testes em `src/__tests__/security.spec.ts`): o token usa `getJwtSecret()`, sem valor padrão fixo; cadastro público nunca cria ADMIN; a conta demo (`shared/demoAccount.ts`) não troca a senha nem cria admin; `uploads/` não é servido estaticamente, a extensão do arquivo vem do tipo permitido (`infra/http/uploads.ts`) e o caminho no servidor não sai na API.
- O Prisma chama o autor do comentário de `author`/`authorId`; a API e o frontend usam `user`/`userId`. Toda leitura de comentário passa por `toApiComment`. Em teste de repositório com Prisma simulado, valide os argumentos com `test/assertValidPrismaArgs.ts`, porque mock sozinho aceita campo que não existe.
- Banco: `connectionDefaults.ts` acrescenta timeouts curtos à URL (e `pgbouncer=true` na porta 6543). `DIRECT_URL` é a usada pelas migrations.
- **Tabela nova em `public` precisa de `ENABLE ROW LEVEL SECURITY` na própria migration**: sem isso a Data API do Supabase a expõe. O backend não é afetado porque conecta como dono das tabelas.
- `/health` não toca no banco (health check do Render e aquecimento do site); `/health/db` faz `SELECT 1`. O `CMD` do Dockerfile abre a porta primeiro e roda migrations e seed em segundo plano: não volte a colocá-los antes do servidor.
- O Swagger em uso é `src/swagger.ts`, escrito à mão: atualize-o junto com as rotas. Há um teste de contrato para `/health`.

Código morto, que nada importa: `src/infra/http/swagger.ts`, `src/controllers/UserController.ts`, `src/routes/users.routes.ts`, `frontend/src/components/TaskList.tsx`.

## Arquitetura do frontend

- Todo HTTP passa por `services/api.ts` (`ApiError` com `status`; 0 = não alcançou o servidor). O token JWT fica no `localStorage`.
- O login e o carregamento do perfil tentam de novo enquanto o backend gratuito acorda (`services/wakeRetry.ts`, até ~90 s).
- Redux guarda autenticação e tarefas (thunks, sem RTK Query); comentários, anexos, etiquetas e usuários são buscados direto nos componentes.
- Um token salvo não autentica sozinho: `App.tsx` carrega o perfil antes. Só 401/403/404 descartam o token; servidor fora ou acordando não desloga.
- `VITE_API_URL` é lida no **build**, não em tempo de execução.
- Tema escuro: cores novas saem das variáveis do `:root` em `App.css` (ainda há valores fixos em `KanbanBoard.tsx`, `TaskCard.tsx` e alguns `.css`). Acento amarelo, sem roxo (vale também para emojis, ver `font-variant-emoji`).
