# Racing of Legends — API

Backend da plataforma competitiva de League of Legends. Permite criar campeonatos entre amigos com pontuação automática baseada em KDA de partidas ranked, integrando com a Riot Games API via sistema de fila com controle de rate limiting.

> **Base URL:** `http://localhost:3000/api`
> **Documentação Swagger:** `http://localhost:3000/docs`
> **Documentação Riot Games API:** `https://developer.riotgames.com/docs/lol`

---

## Sumário

1. [Stack](#stack)
2. [Arquitetura geral](#arquitetura-geral)
3. [Estrutura de pastas](#estrutura-de-pastas)
4. [Módulos](#módulos)
5. [Padrões de código](#padrões-de-código)
6. [Schema do banco](#schema-do-banco)
7. [Sistema de autenticação](#sistema-de-autenticação)
8. [Riot API — Fila, cache e rate limiting](#riot-api--fila-cache-e-rate-limiting)
9. [Sistema de pontuação](#sistema-de-pontuação)
10. [Polling de partidas (CRON)](#polling-de-partidas-cron)
11. [Paginação](#paginação)
12. [Health Check](#health-check)
13. [Logging](#logging)
14. [Endpoints](#endpoints)
15. [Variáveis de ambiente](#variáveis-de-ambiente)

---

## Stack

| Componente        | Tecnologia                                        |
| ----------------- | ------------------------------------------------- |
| Framework         | NestJS 11                                         |
| Linguagem         | TypeScript (strict, `isolatedModules`)            |
| ORM               | Prisma 7 + `@prisma/adapter-pg`                   |
| Banco de dados    | PostgreSQL 16                                     |
| Cache / Fila      | Redis 7 + BullMQ (`@nestjs/bullmq`)               |
| Auth              | Better Auth 1.5 via `@thallesp/nestjs-better-auth` |
| HTTP Client       | `@nestjs/axios` (wrapper interno)                 |
| Logger            | `nestjs-pino` + `pino-http` + `pino-pretty` (dev) |
| Validação         | `class-validator` + `class-transformer`           |
| Docs              | Swagger / OpenAPI (`@nestjs/swagger`)             |
| Agendamento       | `@nestjs/schedule` (CRON)                         |
| Rate limiting HTTP | `@nestjs/throttler`                              |
| Segurança         | `helmet` + `cors`                                 |

---

## Arquitetura geral

```mermaid
graph TD
    Client["Cliente (Frontend / Swagger)"]
    API["NestJS API :3000"]
    PG["PostgreSQL 16"]
    Redis["Redis 7"]
    Riot["Riot Games API"]

    Client -- "HTTP + Cookie" --> API
    API -- "Prisma" --> PG
    API -- "ioredis" --> Redis
    Redis -- "BullMQ Queue" --> Processor
    Processor["RiotQueueProcessor"] -- "axios" --> Riot
    Processor -- "cache GET/SET" --> Redis
```

### Fluxo completo de chamada à Riot API

Toda chamada à Riot API obrigatoriamente passa pelo pipeline de fila. Nenhum módulo acessa a Riot diretamente via HTTP.

```mermaid
sequenceDiagram
    participant S as Service
    participant RAS as RiotApiService
    participant RQS as RiotQueueService
    participant BQ as BullMQ Queue
    participant P as RiotQueueProcessor
    participant RC as RiotCacheService (Redis)
    participant RL as RiotRateLimiter (Lua/Redis)
    participant H as HttpService (axios)

    S->>RAS: getMatchById(region, matchId)
    RAS->>RQS: enqueue(url, cacheKey, priority)
    RQS->>BQ: add job (priority 1|5|10)
    BQ->>P: process job
    P->>RC: GET cache
    alt cache hit
        RC-->>P: cached response
    else cache miss
        P->>RL: acquireSlot() [Lua atomic]
        RL-->>P: ok / wait
        P->>H: GET https://riot-api...
        H-->>P: response
        P->>RC: SET cache (TTL)
    end
    P-->>RQS: result
    RQS-->>RAS: data
    RAS-->>S: typed response
```

---

## Estrutura de pastas

```
apps/api/src/
│
├── app.module.ts              # Módulo raiz — registra todos os módulos globais e features
├── main.ts                    # Bootstrap: Swagger, Helmet, ValidationPipe, CORS, pino
│
├── database/
│   ├── database.module.ts     # @Global — provê PrismaService
│   └── prisma.service.ts      # Extends PrismaClient (adapter-pg)
│
├── generated/
│   └── prisma/                # Cliente Prisma gerado (nunca editar manualmente)
│
├── shared/                    # Infraestrutura transversal (@Global, sem regras de negócio)
│   ├── dto/
│   │   ├── pagination-query.dto.ts    # { page, limit }
│   │   └── paginated-response.dto.ts  # { data, total, page, limit, totalPages }
│   ├── health/
│   │   ├── health.module.ts
│   │   ├── health.controller.ts       # GET /health (@AllowAnonymous)
│   │   └── health.service.ts          # Verifica DB + Redis
│   ├── http/
│   │   ├── http.module.ts
│   │   └── http.service.ts            # Wrapper axios (firstValueFrom)
│   ├── redis/
│   │   ├── redis.module.ts            # Provê REDIS_CLIENT (ioredis)
│   │   └── redis.constants.ts
│   ├── riot-cache/
│   │   ├── riot-cache.module.ts
│   │   ├── riot-cache.service.ts      # get/set/invalidate + key builders estáticos
│   │   └── riot-cache.constants.ts    # TTLs e prefixos de chave
│   ├── riot-queue/
│   │   ├── riot-queue.module.ts
│   │   ├── riot-queue.service.ts      # enqueue() — envia job e aguarda resultado
│   │   ├── riot-queue.processor.ts    # BullMQ worker — cache → rate limit → HTTP
│   │   ├── riot-queue.types.ts        # RiotJobPriority (CRITICAL=1, NORMAL=5, LOW=10)
│   │   └── riot-rate-limiter.service.ts # Dual sliding window via Lua script
│   └── riot/
│       ├── riot-api.module.ts
│       ├── riot-api.service.ts        # Métodos tipados da Riot API
│       ├── riot-api.types.ts          # Interfaces RiotMatchResponse, etc.
│       └── riot-region.enum.ts        # RiotRegion, RiotPlatform, PLATFORM_TO_REGION
│
└── modules/                   # Features de domínio (nunca @Global)
    ├── auth/
    │   ├── auth.ts                    # Configuração Better Auth (Google + Discord)
    │   └── auth-swagger.paths.ts     # Rotas Better Auth injetadas no Swagger
    ├── user/
    ├── riot-account/
    ├── friendship/
    ├── championship/
    └── match/
```

> **Regra de ouro:** módulos em `shared/` são infraestrutura transversal (`@Global()`). Módulos em `modules/` são features de domínio — **nunca globais**.

---

## Módulos

### Visão geral de dependências

```mermaid
graph LR
    App["AppModule"]

    subgraph Global ["@Global (shared/)"]
        DB["DatabaseModule (PrismaService)"]
        HTTP["HttpModule"]
        Redis["RedisModule"]
        Cache["RiotCacheModule"]
        Queue["RiotQueueModule"]
        RiotApi["RiotApiModule"]
        Health["HealthModule"]
    end

    subgraph Features ["modules/"]
        Auth["AuthModule (Better Auth)"]
        User["UserModule"]
        RiotAcc["RiotAccountModule"]
        Friend["FriendshipModule"]
        Champ["ChampionshipModule"]
        Match["MatchModule"]
    end

    App --> Global
    App --> Features

    RiotAcc --> RiotApi
    Friend --> User
    Champ --> Friend
    Champ --> RiotAcc
    Champ --> Match
    Match --> RiotApi
```

### Módulos de feature

| Módulo             | Responsabilidade                                                    |
| ------------------ | ------------------------------------------------------------------- |
| `AuthModule`       | OAuth Google + Discord via Better Auth. Guarda global ativo em todas as rotas. |
| `UserModule`       | Perfil do usuário (`GET /users/me`, `PATCH /users/me`, `DELETE /users/me`) |
| `RiotAccountModule`| Vinculação e verificação de conta Riot Games por troca de ícone     |
| `FriendshipModule` | Sistema de amizades com pedidos bidirecionais                       |
| `ChampionshipModule` | Campeonatos, membros, pontuação e polling de partidas             |
| `MatchModule`      | Cache e busca de partidas via Riot API (uso interno)                |

---

## Padrões de código

### Repository (abstração de dados)

Cada feature possui uma **classe abstrata** que define o contrato de acesso a dados, e uma **implementação Prisma** que a concretiza. O módulo registra com `{ provide: AbstractClass, useClass: PrismaImpl }`.

```
modules/<feature>/
  repositories/
    <feature>.repository.ts          ← abstract class (contrato puro)
    prisma-<feature>.repository.ts   ← implementação Prisma
```

**Regras:**
- Repositório **não lança exceções HTTP** — só acessa dados
- Repositório **não importa tipos diretamente do Prisma** — usa `entities/`
- `PrismaService` é injetado via `DatabaseModule` (global) — nunca reimportado

### Entity (desacoplamento do ORM)

```
modules/<feature>/
  entities/
    <feature>.entity.ts   ← re-exporta o tipo Prisma
```

```typescript
// entities/championship.entity.ts
export type { Championship } from '../../../generated/prisma/client.js';

// repositories/championship.repository.ts — importa da entidade, não do ORM
import type { Championship } from '../entities/championship.entity.js';

export abstract class ChampionshipRepository {
  abstract findById(id: string): Promise<Championship | null>;
}
```

**Por quê?** Se o ORM mudar (ex: Prisma → Drizzle), basta atualizar o `export` no arquivo de entidade. O contrato abstrato e os serviços permanecem intocados.

### Service (regras de negócio)

```typescript
@Injectable()
export class ChampionshipService {
  constructor(
    private readonly championshipRepository: ChampionshipRepository,
    private readonly memberRepository: ChampionshipMemberRepository,
  ) {}

  // Lança exceções NestJS (NotFoundException, ForbiddenException...)
  // Nunca acessa PrismaService diretamente
  // Nunca define decorators HTTP
}
```

### Controller (camada HTTP)

```typescript
@ApiTags('championships')
@ApiCookieAuth('cookie-auth')
@Controller('championships')
export class ChampionshipController {
  constructor(private readonly service: ChampionshipService) {}

  @Get()
  @ApiOkResponse({ type: PaginatedResponseDto })
  findAll(
    @Session() session: UserSession,
    @Query() query: PaginationQueryDto,
  ) {
    // Delega tudo ao service
    // Sem lógica de negócio aqui
    return this.service.findByUserId(session.user.id, query.page, query.limit);
  }
}
```

### DTOs

**Request DTOs** — validados com `class-validator`:
```typescript
export class CreateChampionshipDto {
  @ApiProperty({ example: 'Liga do Bruno' })
  @IsNotEmpty()
  @MaxLength(100)
  declare name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(-10) @Max(10)
  killPoints?: number;
}
```

**Response DTOs** — todos os campos com `declare` (exigido pelo `strictPropertyInitialization`):
```typescript
export class ChampionshipResponseDto {
  @ApiProperty()
  declare id: string;

  @ApiProperty()
  declare name: string;

  @ApiProperty()
  declare memberCount: number;
}
```

### Helpers de autorização (sem Guards dedicados)

O `ChampionshipService` expõe métodos de assertion reutilizados nos controllers filhos:

```typescript
assertOwner(championshipId, userId)  // lança ForbiddenException
assertMember(championshipId, userId)  // lança ForbiddenException
assertStatus(championship, 'DRAFT')  // lança ConflictException
```

---

## Schema do banco

### Diagrama de entidades (ER)

```mermaid
erDiagram
    User {
        string id PK
        string name
        string email
        string image
    }
    Session {
        string id PK
        string userId FK
        string token
        datetime expiresAt
    }
    RiotAccount {
        string id PK
        string userId FK
        string gameName
        string tagLine
        string puuid
        string region
        boolean verified
        int verificationIconId
        int profileIconId
    }
    Friendship {
        string id PK
        string requesterId FK
        string addresseeId FK
        string status
    }
    Championship {
        string id PK
        string ownerId FK
        string name
        string status
        string gameMode
        datetime startDate
        datetime endDate
        float killPoints
        float deathPoints
        float assistPoints
        float winPoints
        float csPerMinPoints
    }
    ChampionshipMember {
        string id PK
        string championshipId FK
        string userId FK
        string riotAccountId FK
        string role
        string inviteStatus
        float totalPoints
        datetime lastPolledAt
    }
    Match {
        string id PK
        string riotMatchId
        datetime gameStartTime
        int gameDuration
        string gameMode
        int queueId
    }
    MatchParticipant {
        string id PK
        string matchId FK
        string puuid
        string championName
        int kills
        int deaths
        int assists
        boolean win
    }
    ChampionshipMatchScore {
        string id PK
        string championshipMemberId FK
        string matchParticipantId FK
        float points
        json breakdown
    }

    User ||--o{ Session : "tem"
    User ||--o{ RiotAccount : "vincula"
    User ||--o{ Friendship : "envia (requester)"
    User ||--o{ Friendship : "recebe (addressee)"
    User ||--o{ Championship : "cria"
    User ||--o{ ChampionshipMember : "participa"
    Championship ||--o{ ChampionshipMember : "tem"
    RiotAccount ||--o{ ChampionshipMember : "usa"
    ChampionshipMember ||--o{ ChampionshipMatchScore : "tem"
    Match ||--o{ MatchParticipant : "tem"
    MatchParticipant ||--o{ ChampionshipMatchScore : "origina"
```

### Enums de status (strings no banco)

| Entidade             | Campo          | Valores                            |
| -------------------- | -------------- | ---------------------------------- |
| `Friendship`         | `status`       | `PENDING`, `ACCEPTED`, `REJECTED`  |
| `Championship`       | `status`       | `DRAFT`, `ACTIVE`, `FINISHED`      |
| `ChampionshipMember` | `role`         | `OWNER`, `MEMBER`                  |
| `ChampionshipMember` | `inviteStatus` | `PENDING`, `ACCEPTED`, `DECLINED`  |

---

## Sistema de autenticação

Autenticação gerenciada pelo **Better Auth** via `@thallesp/nestjs-better-auth`.

```mermaid
sequenceDiagram
    participant U as Usuário
    participant F as Frontend
    participant B as Better Auth (/api/auth/*)
    participant DB as PostgreSQL

    U->>F: Clica "Entrar com Google"
    F->>B: GET /api/auth/sign-in/social?provider=google
    B->>U: Redireciona para OAuth Google
    U->>B: Callback com código
    B->>DB: Cria/atualiza User + Session + Account
    B-->>F: Set-Cookie: better-auth.session_token
    F->>B: GET /api/auth/get-session (cookie)
    B-->>F: { user, session }
```

**Comportamento padrão:** todas as rotas NestJS são **protegidas** pelo `AuthGuard` global registrado pelo `AuthModule.forRoot()`.

| Decorator          | Efeito                                           |
| ------------------ | ------------------------------------------------ |
| _(nada)_           | Rota protegida — requer cookie de sessão válido  |
| `@AllowAnonymous()`| Rota pública (ex: `GET /health`)                 |
| `@OptionalAuth()`  | Sessão opcional — não lança erro se ausente      |
| `@Session()`       | Injeta `UserSession` com dados do usuário logado |

```typescript
// Exemplo de uso
@Get('me')
findMe(@Session() session: UserSession) {
  return this.userService.findById(session.user.id);
}
```

> **TypeScript:** `UserSession` deve sempre usar `import type` devido ao `isolatedModules` + `emitDecoratorMetadata`.

---

## Riot API — Fila, cache e rate limiting

### Por que fila?

A Riot API tem limites rígidos:
- **20 req/s** (configurado com margem: 15 req/s)
- **100 req/2min** (configurado com margem: 75 req/2min)

Toda chamada passa pelo pipeline BullMQ para garantir que os limites nunca sejam ultrapassados, independente de quantos usuários acessam simultaneamente.

### Pipeline detalhado

```mermaid
flowchart TD
    A[Service chama RiotApiService] --> B[RiotQueueService.enqueue]
    B --> C[BullMQ — adiciona job com prioridade]
    C --> D{Redis: cache hit?}
    D -- Sim --> E[Retorna do cache]
    D -- Não --> F{Rate limiter: slot disponível?}
    F -- Sim --> G[HTTP GET — Riot API]
    F -- Não --> H[Aguarda slot — Lua sliding window]
    H --> F
    G --> I{HTTP 429?}
    I -- Sim --> J[Lê Retry-After, pausa fila, retenta via BullMQ]
    J --> F
    I -- Não --> K[Salva no cache Redis com TTL]
    K --> E
```

### Prioridades da fila

```typescript
export enum RiotJobPriority {
  CRITICAL = 1,  // Ações do usuário: vincular conta, verificar, refresh
  NORMAL   = 5,  // Polling automático de partidas (CRON)
  LOW      = 10  // Manutenção / batch
}
```

Ações do usuário sempre processam antes do polling de background — mesmo que a fila esteja cheia.

### TTLs de cache (Redis)

| Dado             | Chave Redis                               | TTL   |
| ---------------- | ----------------------------------------- | ----- |
| Account (nome)   | `riot:cache:account:{region}:{name}:{tag}`| 1h    |
| Summoner (PUUID) | `riot:cache:summoner:{platform}:{puuid}`  | 1h    |
| Match IDs        | `riot:cache:match-ids:{region}:{puuid}`   | 5min  |
| Match detail     | `riot:cache:match:{matchId}`              | 24h   |

### Dual sliding window (Lua script atômico)

O `RiotRateLimiterService` executa um script Lua no Redis que implementa duas janelas simultâneas:
1. `riot:rate:1s` — contador por segundo (PEXPIRE 1000ms)
2. `riot:rate:2m` — sorted set de timestamps (janela de 120s)

Isso garante atomicidade — nenhuma condição de corrida entre múltiplas instâncias.

### Rate limiting HTTP por rota (`@nestjs/throttler`)

Proteção adicional nas rotas que disparam chamadas à Riot API:

| Rota                              | short (1s) | medium (1min) |
| --------------------------------- | ---------- | ------------- |
| `POST /riot-accounts`             | 2 req      | 5 req         |
| `POST /riot-accounts/me/verify`   | 2 req      | 10 req        |
| `PATCH /riot-accounts/me`         | 2 req      | 5 req         |
| `POST /riot-accounts/me/refresh`  | 1 req      | 5 req         |
| Global (todas as outras rotas)    | 5 req      | 30 req        |

---

## Sistema de pontuação

### Fórmula

```
pontos = kills × killPoints
       + deaths × deathPoints        ← geralmente negativo
       + assists × assistPoints
       + (win ? winPoints : 0)
       + (csTotal / duraçãoEmMinutos) × csPerMinPoints
```

**Pesos padrão por campeonato:**

| Parâmetro       | Padrão |
| --------------- | ------ |
| `killPoints`    | `3.0`  |
| `deathPoints`   | `-1.0` |
| `assistPoints`  | `1.0`  |
| `winPoints`     | `5.0`  |
| `csPerMinPoints`| `0.5`  |

Os pesos são **configuráveis por campeonato** — o owner define ao criar ou editar (apenas em `DRAFT`).

### Exemplo de cálculo

> Partida: 8/3/12, 178 CS + 24 neutros, 30min, vitória

```
kills   = 8  × 3.0  = 24.00
deaths  = 3  × -1.0 = -3.00
assists = 12 × 1.0  = 12.00
win     = 1  × 5.0  = 5.00
cs/min  = (178 + 24) / 30 = 6.73 cs/min × 0.5 = 3.37
─────────────────────────────────────────────────
total   = 41.37 pts
```

**Breakdown armazenado como JSON:**
```json
{
  "kills": 24,
  "deaths": -3,
  "assists": 12,
  "win": 5,
  "cs": 3.37
}
```

### Responsabilidades

| Classe                      | Responsabilidade                                              |
| --------------------------- | ------------------------------------------------------------- |
| `ChampionshipScoreService`  | Cálculo puro (`calculateScore`) + persistência (`calculateAndSave`) |
| `ChampionshipPollingService`| Identifica partidas novas e aciona o `ScoreService`           |
| `ChampionshipMemberRepository` | `updateTotalPoints` — atualiza `totalPoints` do membro     |

---

## Polling de partidas (CRON)

```mermaid
flowchart TD
    CRON["@Cron EVERY_5_MINUTES"] --> A[Busca todos championships ACTIVE]
    A --> B{endDate < agora?}
    B -- Sim --> C[Auto-finish → status FINISHED]
    B -- Não --> D[Busca membros ACCEPTED]
    D --> E[Para cada membro com PUUID]
    E --> F["getRecentMatchIds(region, puuid, startTime, queueId)\n— prioridade NORMAL"]
    F --> G[Filtra match IDs já processados]
    G --> H{Matches novos?}
    H -- Não --> I[updateLastPolledAt e continua]
    H -- Sim --> J["findOrFetchMatch(region, matchId)\n— prioridade NORMAL"]
    J --> K[Encontra MatchParticipant do membro por PUUID]
    K --> L{Score já existe?}
    L -- Sim --> M[Skip — race condition guard]
    L -- Não --> N["calculateAndSave(member, participant, championship)"]
    N --> O[Persiste ChampionshipMatchScore]
    O --> P[Atualiza totalPoints do membro]
```

**Detalhes importantes:**
- Prioridade `NORMAL` (5) — nunca bloqueia ações do usuário (`CRITICAL = 1`)
- `lastPolledAt` é atualizado **sempre**, mesmo sem partidas novas
- Guard contra race condition: verifica `findByMemberAndParticipant` antes de calcular
- Erros por membro são capturados individualmente — um membro com falha não para o polling dos outros
- O filtro de partidas usa `startTime = championship.startDate` e `queue = GAME_MODE_QUEUE_MAP[gameMode]`

### Mapeamento de modos de jogo

```typescript
// championship.constants.ts
export const GAME_MODE_QUEUE_MAP: Record<string, number> = {
  RANKED_SOLO_5x5: 420,
  RANKED_FLEX_5x5: 440,
};
```

---

## Paginação

Todos os endpoints de listagem retornam `PaginatedResponseDto<T>`:

```typescript
// Query params
class PaginationQueryDto {
  page: number = 1;     // @Min(1)
  limit: number = 20;   // @Min(1) @Max(100)
}

// Resposta
class PaginatedResponseDto<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
```

**Endpoints paginados:**

| Endpoint                                         | Descrição                    |
| ------------------------------------------------ | ---------------------------- |
| `GET /friendships`                               | Lista de amigos              |
| `GET /friendships/pending`                       | Pedidos recebidos pendentes  |
| `GET /friendships/sent`                          | Pedidos enviados             |
| `GET /championships`                             | Meus campeonatos             |
| `GET /championships/:id/members`                 | Membros do campeonato        |
| `GET /championships/:id/members/:memberId/scores`| Histórico de scores          |

---

## Health Check

```
GET /api/health   (público — @AllowAnonymous)
```

**Verifica:**
- PostgreSQL: `SELECT 1` via Prisma
- Redis: `PING` via ioredis

**Respostas:**

```jsonc
// 200 OK — tudo saudável
{
  "status": "ok",
  "checks": {
    "database": "ok",
    "redis": "ok"
  }
}

// 503 Service Unavailable — algum serviço indisponível
{
  "status": "error",
  "checks": {
    "database": "ok",
    "redis": "error"
  }
}
```

---

## Logging

A API usa **nestjs-pino** como logger, substituindo o logger padrão do NestJS.

- **Desenvolvimento:** `pino-pretty` (colorido, single-line, legível)
- **Produção:** JSON estruturado (compatível com Datadog, Loki, etc.)
- Todo request HTTP é logado automaticamente pelo `pino-http` (método, path, status, duração)
- Uso interno com `new Logger(ClassName.name)` — compatível com a API padrão do NestJS

```typescript
// Configuração em app.module.ts
LoggerModule.forRoot({
  pinoHttp: {
    transport: process.env.NODE_ENV !== 'production'
      ? { target: 'pino-pretty', options: { colorize: true, singleLine: true } }
      : undefined,
    level: process.env.LOG_LEVEL ?? 'info',
  },
})
```

---

## Endpoints

### Auth (`/api/auth/*`)

Gerenciado pelo Better Auth — não passa pelo pipeline NestJS. Documentado no Swagger via injeção manual de paths.

| Método | Rota                           | Descrição                      |
| ------ | ------------------------------ | ------------------------------ |
| GET    | `/api/auth/sign-in/social`     | Inicia OAuth (Google/Discord)  |
| GET    | `/api/auth/callback/:provider` | Callback OAuth                 |
| GET    | `/api/auth/get-session`        | Retorna sessão atual           |
| POST   | `/api/auth/sign-out`           | Encerra sessão                 |

---

### Users (`/api/users`)

| Método | Rota             | Descrição                  | Auth   |
| ------ | ---------------- | -------------------------- | ------ |
| GET    | `/users/me`      | Dados do usuário logado    | ✅     |
| PATCH  | `/users/me`      | Atualiza nome/imagem       | ✅     |
| DELETE | `/users/me`      | Remove conta               | ✅     |
| GET    | `/users/:id`     | Perfil público de usuário  | ✅     |

---

### Riot Accounts (`/api/riot-accounts`)

Fluxo de vinculação em 2 etapas: (1) registrar → receber `verificationIconId`, (2) trocar ícone no LoL → verificar.

| Método | Rota                      | Descrição                                      | Auth | Throttle |
| ------ | ------------------------- | ---------------------------------------------- | ---- | -------- |
| POST   | `/riot-accounts`          | Vincular conta Riot (etapa 1)                  | ✅   | 2/s, 5/min |
| GET    | `/riot-accounts/me`       | Minha conta vinculada                          | ✅   | 5/s global |
| POST   | `/riot-accounts/me/verify`| Verificar conta por troca de ícone (etapa 2)   | ✅   | 2/s, 10/min |
| PATCH  | `/riot-accounts/me`       | Atualizar gameName/tagLine                     | ✅   | 2/s, 5/min |
| POST   | `/riot-accounts/me/refresh`| Atualizar dados do invocador                  | ✅   | 1/s, 5/min |
| DELETE | `/riot-accounts/me`       | Desvincular conta                              | ✅   | — |

---

### Friendships (`/api/friendships`)

| Método | Rota                    | Descrição                                | Auth |
| ------ | ----------------------- | ---------------------------------------- | ---- |
| POST   | `/friendships`          | Enviar pedido de amizade                 | ✅   |
| GET    | `/friendships`          | Listar amigos (ACCEPTED) — paginado      | ✅   |
| GET    | `/friendships/pending`  | Pedidos recebidos pendentes — paginado   | ✅   |
| GET    | `/friendships/sent`     | Pedidos enviados — paginado              | ✅   |
| PATCH  | `/friendships/:id/accept` | Aceitar pedido                         | ✅   |
| PATCH  | `/friendships/:id/reject` | Rejeitar pedido                         | ✅   |
| DELETE | `/friendships/:id`      | Desfazer amizade ou cancelar pedido      | ✅   |

**Regras de negócio:**
- Não pode enviar pedido para si mesmo
- Pedido único por par de usuários (constraint `[requesterId, addresseeId]`)
- Só o destinatário (`addresseeId`) pode aceitar/rejeitar
- Qualquer um dos dois pode deletar (cancelar ou desfazer)
- `areFriends()` exportado para uso do `ChampionshipModule`

---

### Championships (`/api/championships`)

#### Campeonato

| Método | Rota                       | Descrição                                    | Auth | Regra                           |
| ------ | -------------------------- | -------------------------------------------- | ---- | ------------------------------- |
| POST   | `/championships`           | Criar campeonato                             | ✅   | Owner precisa ter conta Riot verificada. Owner auto-adicionado como membro. |
| GET    | `/championships`           | Listar meus campeonatos — paginado           | ✅   | Filtro opcional por `?status=`  |
| GET    | `/championships/:id`       | Detalhes do campeonato                       | ✅   | Apenas membros ACCEPTED         |
| PATCH  | `/championships/:id`       | Editar configurações                         | ✅   | Só owner, só status DRAFT       |
| DELETE | `/championships/:id`       | Excluir campeonato                           | ✅   | Só owner, só status DRAFT       |
| POST   | `/championships/:id/activate` | DRAFT → ACTIVE                            | ✅   | Mín. 2 membros ACCEPTED         |
| POST   | `/championships/:id/finish`   | ACTIVE → FINISHED                         | ✅   | Só owner                        |

#### Membros

| Método | Rota                                              | Descrição                        | Auth | Regra                                      |
| ------ | ------------------------------------------------- | -------------------------------- | ---- | ------------------------------------------ |
| POST   | `/championships/:id/members`                      | Convidar membro                  | ✅   | Só owner; convidado deve ser amigo com conta Riot verificada |
| GET    | `/championships/:id/members`                      | Listar membros — paginado        | ✅   | Apenas membros ACCEPTED                    |
| PATCH  | `/championships/:id/members/:memberId/accept`     | Aceitar convite                  | ✅   | Só o convidado                             |
| PATCH  | `/championships/:id/members/:memberId/decline`    | Recusar convite                  | ✅   | Só o convidado                             |
| DELETE | `/championships/:id/members/:memberId`            | Sair ou remover membro           | ✅   | Owner remove qualquer membro; membro sai. Proibido em ACTIVE. |
| GET    | `/championships/:id/members/:memberId/scores`     | Histórico de scores — paginado   | ✅   | Qualquer membro do campeonato              |

#### Ciclo de vida de um campeonato

```mermaid
stateDiagram-v2
    [*] --> DRAFT : POST /championships (owner cria)
    DRAFT --> ACTIVE : POST /activate (≥2 membros ACCEPTED)
    ACTIVE --> FINISHED : POST /finish (owner)
    ACTIVE --> FINISHED : CRON auto-finish (endDate expirou)
    DRAFT --> [*] : DELETE (owner)
```

---

### Health (`/api/health`)

| Método | Rota      | Auth  | Descrição             |
| ------ | --------- | ----- | --------------------- |
| GET    | `/health` | ❌    | Status da aplicação   |

---

## Variáveis de ambiente

```bash
# Banco de dados
DATABASE_URL=postgresql://user:pass@localhost:5432/racing_of_legends

# Better Auth
BETTER_AUTH_SECRET=          # openssl rand -base64 32
BETTER_AUTH_URL=http://localhost:3000
FRONTEND_URL=http://localhost:3001

# OAuth providers
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
DISCORD_CLIENT_ID=
DISCORD_CLIENT_SECRET=

# Riot Games
RIOT_API_KEY=

# Redis
REDIS_URL=redis://localhost:6379
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# Rate limiting Riot (margem ~75% do limite real)
RIOT_RATE_LIMIT_PER_SECOND=15     # real: 20/s
RIOT_RATE_LIMIT_PER_WINDOW=75     # real: 100/2min
RIOT_RATE_LIMIT_WINDOW_MS=120000

# Servidor
PORT=3000
NODE_ENV=development
LOG_LEVEL=info                    # pino log level: trace|debug|info|warn|error
```

---

## Inicialização local

```bash
# Na raiz do monorepo
pnpm install

# Subir infraestrutura (PostgreSQL + Redis)
docker compose up postgres redis

# Aplicar migrations e gerar cliente Prisma
pnpm --filter api exec prisma migrate deploy
pnpm --filter api exec prisma generate

# Iniciar a API em modo desenvolvimento
pnpm --filter api dev

# Build de produção
pnpm --filter api build

# Swagger disponível em:
# http://localhost:3000/docs
```
