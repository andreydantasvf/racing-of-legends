> Plano de implementação escrito no início do projeto. Itens marcados como "futuro" podem já estar implementados; veja o [README](../README.md).

# Racing of Legends — Design & Implementation Plan

## Context

Projeto pessoal de plataforma competitiva para League of Legends. Permite que usuários criem campeonatos entre amigos, acompanhando pontuação baseada em KDA de partidas ranked. Integra com a Riot Games API via polling com BullMQ para controle de rate limiting.

O projeto já possui monorepo Turborepo configurado com Next.js 16, NestJS 11, PostgreSQL 16 e Prisma 7.

---

## Stack

| Componente | Tecnologia                           |
| ---------- | ------------------------------------ |
| Frontend   | Next.js 16 + Tailwind CSS 4          |
| Backend    | NestJS 11                            |
| Auth       | Better Auth (Google + Discord OAuth) |
| Database   | PostgreSQL 16 + Prisma 7             |
| Cache      | Redis 7                              |
| Queue      | BullMQ                               |
| Riot API   | Client HTTP manual (axios)           |
| Monorepo   | Turborepo + pnpm                     |
| Deploy     | Docker Compose                       |

---

## Arquitetura

```
┌─────────────┐     ┌──────────────┐     ┌─────────┐
│  Next.js     │────▶│  NestJS API  │────▶│ Postgres│
│  (Frontend)  │◀────│  (Backend)   │◀────│   16    │
└─────────────┘     └──────┬───────┘     └─────────┘
                           │
                    ┌──────┴───────┐
                    │    Redis     │
                    │  (Cache +    │
                    │  Rate Limit +│
                    │   BullMQ)    │
                    └──────┬───────┘
                           │
                    ┌──────┴───────┐
                    │  Riot API    │
                    │  (via Queue) │
                    └──────────────┘
```

### Fluxo de chamadas à Riot API

Toda chamada à Riot API passa obrigatoriamente pelo seguinte pipeline:

```
Controller → Service → RiotApiService → RiotQueueService
                                              │
                                    ┌─────────▼──────────┐
                                    │  BullMQ (riot-api)  │
                                    │  Priority Queue     │
                                    └─────────┬──────────┘
                                              │
                                    ┌─────────▼──────────┐
                                    │  RiotQueueProcessor │
                                    │  1. Check Redis cache│
                                    │  2. Wait rate limit  │
                                    │  3. HTTP call        │
                                    │  4. Set Redis cache  │
                                    └─────────┬──────────┘
                                              │
                          ┌───────────────────┼───────────────────┐
                          │                   │                   │
                ┌─────────▼──────┐  ┌────────▼───────┐  ┌───────▼──────┐
                │ RiotRateLimiter│  │  RiotCacheService│  │  HttpService │
                │ Lua script Redis│  │  Redis GET/SET  │  │  (axios)     │
                │ 15/s + 75/2min │  │  TTL por tipo   │  │              │
                └────────────────┘  └─────────────────┘  └──────────────┘
```

### Módulos NestJS

**`shared/` — Infraestrutura transversal (`@Global()`)**

- `DatabaseModule` — PrismaService
- `HttpModule` — wrapper axios
- `RedisModule` — conexão ioredis compartilhada
- `RiotCacheModule` — cache Redis para respostas da Riot API
- `RiotQueueModule` — BullMQ + processor + rate limiter

**`modules/` — Features de domínio**

- `AuthModule` — Better Auth (Google + Discord OAuth)
- `UserModule` — perfil do usuário
- `RiotAccountModule` — vinculação + verificação de conta Riot
- `ChampionshipModule` — campeonatos _(futuro)_
- `MatchModule` — processamento de partidas _(futuro)_

---

## Padrões e Convenções

### Estrutura de pastas

```
src/
  shared/                        ← infraestrutura transversal, sempre @Global()
    http/
      http.module.ts
      http.service.ts
    redis/
      redis.module.ts            ← provê REDIS_CLIENT (ioredis)
      redis.constants.ts
    riot-cache/
      riot-cache.module.ts
      riot-cache.service.ts      ← get/set/invalidate + key builders estáticos
      riot-cache.constants.ts    ← TTLs e prefixos
    riot-queue/
      riot-queue.module.ts
      riot-queue.service.ts      ← enqueue() + waitUntilFinished()
      riot-queue.processor.ts    ← BullMQ worker
      riot-queue.types.ts        ← RiotJobPriority, interfaces
      riot-rate-limiter.service.ts ← dual sliding window via Lua
    riot/
      riot-api.module.ts
      riot-api.service.ts        ← métodos públicos (getAccountByRiotId, getSummonerByPuuid)
      riot-api.types.ts
      riot-region.enum.ts
  database/
    database.module.ts
    prisma.service.ts
  modules/                       ← features de domínio, nunca @Global()
    <feature>/
      <feature>.module.ts
      <feature>.controller.ts
      <feature>.service.ts
      entities/
        <feature>.entity.ts            ← re-exporta tipo do ORM (ex: Prisma)
      repositories/
        <feature>.repository.ts        ← abstract class (importa de entities/)
        prisma-<feature>.repository.ts ← implementação Prisma
      dto/
        <feature>-response.dto.ts
        create-<feature>.dto.ts
        update-<feature>.dto.ts
      guards/                          ← guards específicos da feature
```

> **Regra:** módulos em `shared/` são infraestrutura transversal e registrados como `@Global()`. Módulos em `modules/` são features de domínio — nunca globais.

---

### Repository

Responsabilidade única: **acesso direto ao banco**. Sem regras de negócio, sem exceções HTTP.

- Classe abstrata define o contrato (`abstract class FeatureRepository`)
- `PrismaFeatureRepository` implementa usando `PrismaService`
- Registrado no module como `{ provide: FeatureRepository, useClass: PrismaFeatureRepository }`
- `DatabaseModule` é `@Global()` — nunca importar `PrismaService` diretamente nos módulos
- **A abstração nunca importa tipos diretamente do ORM** — usa `entities/<feature>.entity.ts` como indireção

### Entities

Cada feature expõe seus tipos de domínio via `entities/<feature>.entity.ts`, que re-exporta o tipo do ORM atual. A classe abstrata do repositório importa de `entities/`, não de `generated/prisma/`. Assim, ao trocar de ORM, basta atualizar o `export` no arquivo de entidade — sem tocar no contrato ou nos serviços.

```typescript
// entities/feature.entity.ts
export type { Feature } from '../../../generated/prisma/client.js';

// feature.repository.ts  ← importa da entidade, não do ORM
import type { Feature } from '../entities/feature.entity.js';

export abstract class FeatureRepository {
  abstract findById(id: string): Promise<Feature | null>;
  abstract create(data: CreateFeatureData): Promise<Feature>;
  abstract update(id: string, data: UpdateFeatureData): Promise<Feature>;
  abstract delete(id: string): Promise<void>;
}

// prisma-feature.repository.ts  ← implementação acoplada ao ORM (esperado)
@Injectable()
export class PrismaFeatureRepository implements FeatureRepository {
  constructor(private readonly prisma: PrismaService) {}

  findById(id: string) {
    return this.prisma.feature.findUnique({ where: { id } });
  }
  // ...
}
```

---

### Service

Responsabilidade única: **regras de negócio**. Sem acesso direto ao banco, sem decorators HTTP.

- Lança exceções NestJS (`NotFoundException`, `BadRequestException`, `ForbiddenException`, etc.)
- Compõe chamadas ao repository; nunca acessa `PrismaService` diretamente
- Pode injetar outros services quando há dependência entre módulos

```typescript
@Injectable()
export class FeatureService {
  constructor(private readonly featureRepository: FeatureRepository) {}

  async findById(id: string): Promise<FeatureResponseDto> {
    const item = await this.featureRepository.findById(id);
    if (!item) throw new NotFoundException('Recurso não encontrado');
    return item;
  }

  async update(id: string, dto: UpdateFeatureDto): Promise<FeatureResponseDto> {
    await this.findById(id); // garante existência antes de atualizar
    return this.featureRepository.update(id, dto);
  }
}
```

---

### Controller

Responsabilidade única: **camada HTTP**. Sem regras de negócio, sem acesso a repositórios.

- Delega tudo ao service
- Lida com `@Param`, `@Body`, `@Query`, `@Session`
- Define status codes (`@HttpCode`) e decorators Swagger
- Autenticação via `@Session()` do `@thallesp/nestjs-better-auth` — todas as rotas são protegidas por padrão; usar `@AllowAnonymous()` para rotas públicas
- Rotas que chamam a Riot API devem ter `@Throttle` com limites específicos

```typescript
@ApiTags('feature')
@ApiCookieAuth('cookie-auth')
@ApiUnauthorizedResponse({ description: 'Sessão ausente ou expirada' })
@Controller('feature')
export class FeatureController {
  constructor(private readonly featureService: FeatureService) {}

  @Get(':id')
  @ApiOperation({ summary: 'Buscar por ID' })
  @ApiParam({ name: 'id', example: 'cm9abc123' })
  @ApiOkResponse({ type: FeatureResponseDto })
  @ApiNotFoundResponse({ description: 'Não encontrado' })
  findOne(@Param('id') id: string): Promise<FeatureResponseDto> {
    return this.featureService.findById(id);
  }
}
```

---

### DTOs

**Request DTOs** — validação com `class-validator` + documentação com `@ApiProperty`. Usar `declare` por causa do `strictPropertyInitialization`:

```typescript
export class CreateFeatureDto {
  @ApiProperty({ example: 'valor' })
  @IsString()
  @MaxLength(100)
  declare name: string;

  @ApiPropertyOptional({ example: 'opcional' })
  @IsOptional()
  @IsString()
  description?: string;
}
```

**Response DTOs** — usam `declare` em todos os campos:

```typescript
export class FeatureResponseDto {
  @ApiProperty({ example: 'cm9abc123' })
  declare id: string;

  @ApiProperty({ example: 'valor', nullable: true })
  declare field: string | null;

  @ApiProperty({ example: '2025-01-01T00:00:00.000Z' })
  declare createdAt: Date;
}
```

---

### Swagger

Disponível em `http://localhost:3000/docs`. Toda documentação fica nos decorators — sem comentários JSDoc paralelos.

**Padrão por tipo de operação:**

```typescript
// GET — retorna recurso existente
@ApiOperation({ summary: 'Título curto' })
@ApiOkResponse({ type: FeatureResponseDto })
@ApiNotFoundResponse({ description: 'Não encontrado' })

// POST — cria novo recurso
@ApiOperation({ summary: 'Título curto' })
@ApiCreatedResponse({ type: FeatureResponseDto })
@ApiBadRequestResponse({ description: 'Dados inválidos no body' })

// PATCH — atualização parcial
@ApiOperation({ summary: 'Título curto' })
@ApiOkResponse({ type: FeatureResponseDto })
@ApiBadRequestResponse({ description: 'Dados inválidos no body' })
@ApiNotFoundResponse({ description: 'Não encontrado' })

// DELETE — remoção (sem body de retorno)
@HttpCode(HttpStatus.NO_CONTENT)
@ApiOperation({ summary: 'Título curto' })
@ApiNoContentResponse({ description: 'Removido com sucesso' })
@ApiNotFoundResponse({ description: 'Não encontrado' })
```

Cada novo módulo deve registrar sua tag no `DocumentBuilder` em `main.ts`:

```typescript
.addTag('feature', 'Descrição curta do módulo')
```

---

### HttpModule (`shared/http`)

Módulo global que encapsula o `@nestjs/axios`. Qualquer módulo que precise fazer chamadas HTTP externas injeta `HttpService`.

> ⚠️ Para chamadas à Riot API, **nunca usar `HttpService` diretamente**. Usar `RiotApiService`, que gerencia fila, cache e rate limiting automaticamente.

- Retorna **Promises** (converte Observables via `firstValueFrom`)
- Erros Axios são logados e relançados para o caller tratar
- Configurado com `timeout: 10s` e `maxRedirects: 3`

---

### Riot API — Rate Limiting, Fila e Cache

#### Limites da Development Key

- **20 req/s** (usado com margem: **15 req/s**)
- **100 req/2min** (usado com margem: **75 req/2min**)

#### Como funciona

Toda chamada passa pelo `RiotQueueService.enqueue()`:

1. **Cache check**: o processor verifica o Redis antes de qualquer chamada HTTP
2. **Rate limiter**: Lua script atômico no Redis com dual sliding window:
   - `riot:rate:1s` — counter com PEXPIRE 1000ms
   - `riot:rate:2m` — sorted set de timestamps (janela deslizante)
3. **Chamada HTTP** via `HttpService`
4. **429 dinâmico**: lê `Retry-After`, pausa a fila (`riot:rate:paused`) e retenta via BullMQ
5. **Cache set**: salva resposta no Redis com TTL configurado

#### Prioridades da fila

| Prioridade | Valor | Uso                                                |
| ---------- | ----- | -------------------------------------------------- |
| `CRITICAL` | 1     | Ações do usuário (create, verify, update, refresh) |
| `NORMAL`   | 5     | Polling de partidas _(futuro)_                     |
| `LOW`      | 10    | Manutenção/batch _(futuro)_                        |

#### TTLs de cache

| Dado                       | Key Redis                                  | TTL                      |
| -------------------------- | ------------------------------------------ | ------------------------ |
| Account (gameName/tagLine) | `riot:cache:account:{region}:{name}:{tag}` | 1h                       |
| Summoner (PUUID)           | `riot:cache:summoner:{platform}:{puuid}`   | 1h                       |
| Match IDs                  | `riot:cache:match-ids:{region}:{puuid}`    | 5min _(futuro)_          |
| Match detail               | `riot:cache:match:{matchId}`               | 24h _(futuro, imutável)_ |

#### Rate limiting nas rotas (Throttler)

O `@nestjs/throttler` protege contra abuso nas rotas que disparam chamadas à Riot API:

| Rota                             | short (1s)     | medium (1min)   |
| -------------------------------- | -------------- | --------------- |
| `POST /riot-accounts`            | 2 req          | 5 req           |
| `POST /riot-accounts/me/verify`  | 2 req          | 10 req          |
| `PATCH /riot-accounts/me`        | 2 req          | 5 req           |
| `POST /riot-accounts/me/refresh` | 1 req          | 5 req           |
| `GET /riot-accounts/me`          | 5 req (global) | 30 req (global) |

```typescript
// Exemplo de uso no controller
@Post()
@Throttle({ short: { limit: 2, ttl: 1000 }, medium: { limit: 5, ttl: 60000 } })
create(@Session() session: UserSession, @Body() dto: CreateRiotAccountDto) {
  return this.riotAccountService.create(session.user.id, dto);
}
```

---

## Fluxos de Usuário

### Fluxo 1 — Cadastro e Login

```
1. Usuário acessa o frontend
2. Clica em "Entrar com Google" ou "Entrar com Discord"
3. Better Auth redireciona para o OAuth provider
4. Callback recebido → sessão criada no banco (tabelas user + session)
5. Cookie better-auth.session_token salvo no browser
6. Usuário redirecionado para o dashboard
   └── Se não tem conta Riot vinculada → redirecionado para vinculação
```

**Rotas:** `GET /api/auth/sign-in/social` → callback → `GET /api/auth/get-session`

---

### Fluxo 2 — Vinculação de Conta Riot (2 etapas)

#### Etapa 1 — Iniciar vinculação

```
POST /api/riot-accounts
Body: { gameName: "Faker", tagLine: "KR1", region: "kr" }

1. Verifica se usuário já tem conta vinculada → 409 se sim
2. [Riot API] getAccountByRiotId(region, gameName, tagLine)
   └── Vai para a fila BullMQ com prioridade CRITICAL
   └── Rate limiter aguarda slot disponível
   └── Chama GET /riot/account/v1/accounts/by-riot-id/{name}/{tag}
   └── 404 da Riot → NotFoundException("Riot account not found")
3. Verifica se PUUID já está vinculado a outro usuário → 409 se sim
4. [Riot API] getSummonerByPuuid(platform, puuid)
   └── Obtém profileIconId atual do invocador
5. Gera verificationIconId aleatório (diferente do ícone atual)
6. Salva no banco: verified=false, verificationIconId=<gerado>

Resposta 201:
{
  "id": "...",
  "gameName": "Faker",
  "tagLine": "KR1",
  "region": "kr",
  "verified": false,
  "verificationIconId": 29,   ← frontend exibe: "Troque seu ícone para #29"
  ...
}
```

#### Etapa 2 — Confirmar verificação

```
POST /api/riot-accounts/me/verify

1. Busca conta não verificada do usuário → 404 se não existir
2. Verifica se já foi verificada → 409 se sim
3. [Riot API] getSummonerByPuuid(platform, puuid)
   └── Obtém profileIconId ATUAL do invocador no servidor Riot
4. Compara: profileIconId === verificationIconId?
   └── Não → 400: "Profile icon does not match. Expected icon #29, but found #4567"
   └── Sim → continua
5. Atualiza no banco:
   - verified = true
   - verificationIconId = null  (limpa o campo)
   - profileIconId, summonerLevel, summonerId (dados atualizados)

Resposta 200:
{
  "verified": true,
  "verificationIconId": null,
  "profileIconId": 29,
  ...
}
```

**Fluxo completo no frontend:**

```
1. Usuário preenche gameName + tagLine + region → POST /riot-accounts
2. Frontend recebe verificationIconId (ex: 29)
3. Frontend exibe: "Acesse o cliente do LoL → Perfil → Ícone → selecione o ícone #29"
4. Usuário troca o ícone no jogo
5. Usuário clica em "Verificar" → POST /riot-accounts/me/verify
6. Se ícone correto → conta verificada ✓
7. Se ícone errado → mensagem de erro, pode tentar novamente (limite: 10x/min)
```

---

### Fluxo 3 — Atualizar gameName/tagLine

```
PATCH /api/riot-accounts/me
Body: { gameName: "NewName", tagLine: "BR1" }

1. Busca conta vinculada → 404 se não existir
2. [Riot API] getAccountByRiotId(region, newGameName, newTagLine)
3. Compara PUUID retornado com PUUID salvo no banco
   └── Diferente → 400: "PUUID mismatch — new name points to a different account"
   └── Igual → é a mesma conta, só mudou o nome (Riot permite renomear)
4. Atualiza gameName, tagLine, profileIconId, summonerLevel

Resposta 200: dados atualizados
```

---

### Fluxo 4 — Refresh de dados do invocador

```
POST /api/riot-accounts/me/refresh

1. Busca conta vinculada → 404 se não existir
2. [Riot API] getSummonerByPuuid(platform, puuid)
3. Atualiza profileIconId, summonerLevel, summonerId

Útil para: exibir ícone de perfil atualizado no ranking do campeonato
```

---

### Fluxo 5 — Polling de Partidas _(futuro)_

```
CRON (5 min) → Lista PUUIDs de campeonatos ACTIVE
  → Enfileira job "fetch-matches" por PUUID (prioridade NORMAL)
    → Worker:
      1. GET match IDs by PUUID (cache 5min)
      2. Filtra: após startDate + RANKED_SOLO_5x5
      3. Para cada match novo:
         a. GET match details (cache 24h)
         b. Salva Match + MatchParticipant
         c. Calcula pontos com pesos do Championship
         d. Salva ChampionshipMatchScore
         e. Atualiza totalPoints do ChampionshipMember
```

---

## Schema do Banco (Prisma)

### Tabelas Better Auth (auto-gerenciadas)

- `user`, `session`, `account`, `verification`

### Tabelas da Aplicação

**RiotAccount** — vincula conta Riot ao usuário

- `id`, `userId`, `gameName`, `tagLine`, `puuid` (unique), `summonerId`, `region` (RiotPlatform)
- `profileIconId`, `summonerLevel`
- `verified` (boolean, default false) — conta confirmada via ícone de perfil
- `verificationIconId` (int, nullable) — ícone temporário para verificação
- Unique: `[userId, gameName, tagLine]`

**Friendship** — sistema de amizades _(futuro)_

- `id`, `requesterId`, `addresseeId`, `status` (PENDING/ACCEPTED/REJECTED)
- Unique constraint: `[requesterId, addresseeId]`

**Championship** — campeonato criado pelo usuário _(futuro)_

- `id`, `name`, `ownerId`, `startDate`, `endDate`, `status` (DRAFT/ACTIVE/FINISHED), `gameMode`
- Pesos configuráveis: `killPoints` (3), `deathPoints` (-1), `assistPoints` (1), `winPoints` (5), `csPerMinPoints` (0.5)

**ChampionshipMember** — participantes do campeonato _(futuro)_

- `id`, `championshipId`, `userId`, `riotAccountId`, `role` (OWNER/MEMBER), `inviteStatus` (PENDING/ACCEPTED), `totalPoints`
- Unique: `[championshipId, userId]`

**Match** — partida do LoL (cacheada do Riot API) _(futuro)_

- `id`, `riotMatchId` (unique), `gameStartTime`, `gameDuration`, `gameMode`

**MatchParticipant** — stats de um jogador numa partida _(futuro)_

- `id`, `matchId`, `puuid`, `championName`, `kills`, `deaths`, `assists`, `cs`, `win`, `gameDuration`

**ChampionshipMatchScore** — pontuação calculada _(futuro)_

- `id`, `championshipMemberId`, `matchId`, `points`, `breakdown` (JSON)
- Unique: `[championshipMemberId, matchId]`

---

## Riot API Endpoints Utilizados

| Endpoint                                                | Roteamento                          | Uso                                       |
| ------------------------------------------------------- | ----------------------------------- | ----------------------------------------- |
| `GET /riot/account/v1/accounts/by-riot-id/{name}/{tag}` | Regional (americas/europe/asia/sea) | Vincular conta, validar gameName#tag      |
| `GET /lol/summoner/v4/summoners/by-puuid/{puuid}`       | Platform (br1/kr/euw1...)           | Dados do invocador, verificação por ícone |
| `GET /lol/match/v5/matches/by-puuid/{puuid}/ids`        | Regional                            | Match IDs para polling _(futuro)_         |
| `GET /lol/match/v5/matches/{matchId}`                   | Regional                            | Detalhes da partida _(futuro)_            |

---

## Variáveis de Ambiente

```bash
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/racing_of_legends

# Auth
BETTER_AUTH_SECRET=          # openssl rand -base64 32
BETTER_AUTH_URL=http://localhost:3000
FRONTEND_URL=http://localhost:3001

# OAuth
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

# Riot Rate Limiting (margem 75% do limite real)
RIOT_RATE_LIMIT_PER_SECOND=15   # real: 20/s
RIOT_RATE_LIMIT_PER_WINDOW=75   # real: 100/2min
RIOT_RATE_LIMIT_WINDOW_MS=120000
```

---

## Docker

```bash
# Subir todos os serviços (Postgres + Redis + API + Web)
docker compose up

# Apenas infraestrutura (desenvolvimento local)
docker compose up postgres redis
```

Serviços:

- `postgres` — PostgreSQL 16 em `:5432`, healthcheck via `pg_isready`
- `redis` — Redis 7 em `:6379`, healthcheck via `redis-cli ping`, dados persistidos em volume
- `api` — NestJS em `:3000`, aguarda postgres + redis estarem healthy
- `web` — Next.js em `:3001`

---

## Verificação

1. **Auth**: Login via Google/Discord, sessão persistida, logout funciona
2. **Riot Account**: Vincular conta → receber `verificationIconId` → trocar ícone → verificar
3. **Rate Limiting**: Spam em `POST /riot-accounts` → 429 após 5 req/min por IP
4. **Cache**: Segunda chamada para o mesmo account retorna mais rápido (log `Cache hit`)
5. **Rate limiter Redis**: `redis-cli keys "riot:rate:*"` mostra as keys sendo criadas
6. **Swagger**: Todos os endpoints documentados em `http://localhost:3000/docs`
7. **Docker**: `docker compose up` sobe tudo, API aguarda Redis + Postgres saudáveis
8. **Guard `@HasRiotAccount()`**: Rotas protegidas retornam 403 sem conta verificada
