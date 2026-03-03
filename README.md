# Racing of Legends — Design & Implementation Plan

## Context

Projeto pessoal de plataforma competitiva para League of Legends. Permite que usuários criem campeonatos entre amigos, acompanhando pontuação baseada em KDA de partidas ranked. Integra com a Riot Games API via polling com BullMQ para controle de rate limiting.

O projeto já possui monorepo Turborepo configurado com Next.js 16, NestJS 11, PostgreSQL 16 e Prisma 7.

---

## Stack

| Componente | Tecnologia |
|-----------|-----------|
| Frontend | Next.js 16 + Tailwind CSS 4 |
| Backend | NestJS 11 |
| Auth | Better Auth (Google + Discord OAuth) |
| Database | PostgreSQL 16 + Prisma 7 |
| Cache | Redis 7 |
| Queue | BullMQ |
| Riot API | Client HTTP manual (axios) |
| Monorepo | Turborepo + pnpm |
| Deploy | Docker Compose |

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
                    │   BullMQ)    │
                    └──────┬───────┘
                           │
                    ┌──────┴───────┐
                    │  Riot API    │
                    │  (Polling)   │
                    └──────────────┘
```

### Módulos NestJS
- `AuthModule` — Better Auth (Google + Discord OAuth)
- `UserModule` — perfis, amizades
- `ChampionshipModule` — CRUD campeonatos, convites
- `RiotModule` — client API, rate limiting
- `MatchModule` — processamento de partidas, pontuação
- `QueueModule` — BullMQ jobs para polling
- `CacheModule` — Redis cache layer

## Padrões e Convenções

- Todos os módulos do NestJS seguem a estrutura padrão de controller, service, module, repository e dtos.
- Prisma para acesso ao banco, com schema definido no `schema.prisma`.
- Repository pattern: classe abstrata em `<feature>.repository.ts` + implementação Prisma em `prisma-<feature>.repository.ts`. Registrado no module como `{ provide: FeatureRepository, useClass: PrismaFeatureRepository }`.
- `DatabaseModule` é `@Global()` — nunca importar `PrismaService` diretamente nos módulos.

```
modules/<feature>/
  <feature>.module.ts
  <feature>.controller.ts
  <feature>.service.ts
  repositories/
    <feature>.repository.ts        ← abstract class
    prisma-<feature>.repository.ts ← implementação Prisma
  dto/
    <feature>-response.dto.ts      ← tipo de retorno documentado
    create-<feature>.dto.ts
    update-<feature>.dto.ts
```

### Swagger

O Swagger está disponível em `/docs`. Toda documentação fica nos decorators — sem comentários JSDoc paralelos.

**Padrão por controller:**

```typescript
@ApiTags('tag-do-modulo')
@ApiCookieAuth('cookie-auth')
@ApiUnauthorizedResponse({ description: 'Sessão ausente ou expirada' })
@Controller('rota')
export class FeatureController {}
```

**Padrão por endpoint:**

```typescript
// GET — retorna recurso
@ApiOperation({ summary: 'Título curto do endpoint' })
@ApiOkResponse({ type: FeatureResponseDto })
@ApiNotFoundResponse({ description: 'Recurso não encontrado' })

// POST — cria recurso
@ApiOperation({ summary: 'Título curto do endpoint' })
@ApiCreatedResponse({ type: FeatureResponseDto })
@ApiBadRequestResponse({ description: 'Dados inválidos no body' })

// PATCH — atualiza recurso
@ApiOperation({ summary: 'Título curto do endpoint' })
@ApiOkResponse({ type: FeatureResponseDto })
@ApiBadRequestResponse({ description: 'Dados inválidos no body' })
@ApiNotFoundResponse({ description: 'Recurso não encontrado' })

// DELETE — remove recurso (204)
@ApiOperation({ summary: 'Título curto do endpoint' })
@ApiNoContentResponse({ description: 'Removido com sucesso' })
@ApiNotFoundResponse({ description: 'Recurso não encontrado' })

// Parâmetro de rota
@ApiParam({ name: 'id', description: 'ID do recurso', example: 'cm9abc123' })
```

**DTOs de request** usam `@ApiProperty` / `@ApiPropertyOptional` com `example`:

```typescript
export class UpdateFeatureDto {
  @ApiPropertyOptional({ example: 'valor exemplo' })
  @IsOptional()
  @IsString()
  field?: string;
}
```

**DTOs de response** usam `declare` para compatibilidade com `strictPropertyInitialization`:

```typescript
export class FeatureResponseDto {
  @ApiProperty({ example: 'cm9abc123' })
  declare id: string;

  @ApiProperty({ example: 'valor exemplo', nullable: true })
  declare field: string | null;
}
```

---

## Schema do Banco (Prisma)

### Tabelas Better Auth (auto-gerenciadas)
- `user`, `session`, `account`, `verification`

### Tabelas da Aplicação

**RiotAccount** — vincula conta Riot ao usuário
- `id`, `userId`, `gameName`, `tagLine`, `puuid` (unique), `summonerId`, `region`, `profileIconId`, `summonerLevel`

**Friendship** — sistema de amizades
- `id`, `requesterId`, `addresseeId`, `status` (PENDING/ACCEPTED/REJECTED)
- Unique constraint: `[requesterId, addresseeId]`

**Championship** — campeonato criado pelo usuário
- `id`, `name`, `ownerId`, `startDate`, `endDate`, `status` (DRAFT/ACTIVE/FINISHED), `gameMode`
- Pesos configuráveis: `killPoints` (3), `deathPoints` (-1), `assistPoints` (1), `winPoints` (5), `csPerMinPoints` (0.5)

**ChampionshipMember** — participantes do campeonato
- `id`, `championshipId`, `userId`, `riotAccountId`, `role` (OWNER/MEMBER), `inviteStatus` (PENDING/ACCEPTED), `totalPoints`
- Unique: `[championshipId, userId]`

**Match** — partida do LoL (cacheada do Riot API)
- `id`, `riotMatchId` (unique), `gameStartTime`, `gameDuration`, `gameMode`

**MatchParticipant** — stats de um jogador numa partida
- `id`, `matchId`, `puuid`, `championName`, `kills`, `deaths`, `assists`, `cs`, `win`, `gameDuration`

**ChampionshipMatchScore** — pontuação calculada
- `id`, `championshipMemberId`, `matchId`, `points`, `breakdown` (JSON)
- Unique: `[championshipMemberId, matchId]`

---

## Fluxo de Polling (Core)

```
CRON (5 min) → Lista PUUIDs de campeonatos ACTIVE
  → Enfileira job "fetch-matches" por PUUID no BullMQ
    → Worker (rate limit 15 req/s, concurrency 5):
      1. GET match IDs by PUUID (cache 5min)
      2. Filtra: após startDate + RANKED_SOLO_5x5
      3. Para cada match novo:
         a. GET match details (cache 24h)
         b. Salva Match + MatchParticipant
         c. Calcula pontos com pesos do Championship
         d. Salva ChampionshipMatchScore
         e. Atualiza totalPoints
```

### Estratégia de Cache (Redis)
- `riot:matches:{puuid}` → match IDs, TTL 5 min
- `riot:match:{matchId}` → match details, TTL 24h (imutável)
- `riot:summoner:{puuid}` → summoner data, TTL 1h

### Proteções contra Rate Limit Block
1. BullMQ rate limiter a 15 req/s (75% do limite de 20/s)
2. Leitura de headers `X-Rate-Limit-Count` e `Retry-After`
3. Backoff exponencial em HTTP 429
4. Cache agressivo — match details nunca mudam
5. Deduplicação — skip matches já processados no DB
6. Margem de segurança no limite de 100 req/2min (usar ~75)

### Riot API Endpoints Utilizados
- `GET /riot/account/v1/accounts/by-riot-id/{gameName}/{tagLine}` — vincular conta
- `GET /lol/summoner/v4/summoners/by-puuid/{puuid}` — dados do invocador
- `GET /lol/match/v5/matches/by-puuid/{puuid}/ids?type=ranked&startTime={epoch}` — match IDs
- `GET /lol/match/v5/matches/{matchId}` — detalhes da partida

---

## Fluxos Principais

### Login
1. Usuário → "Login com Google/Discord"
2. Better Auth → OAuth redirect
3. Callback → sessão criada
4. Usuário vincula Riot ID (gameName#tagLine)
5. Backend valida via Account V1 e salva PUUID

### Criar Campeonato
1. Preenche nome, datas, pesos de pontuação
2. Convida amigos (da lista de amizades)
3. Amigos aceitam convite
4. No startDate → status ACTIVE → polling inicia

### Ranking
1. Query: `ChampionshipMember ORDER BY totalPoints DESC`
2. Detail: lista `ChampionshipMatchScore` por membro

---

## Plano de Implementação (Ordem)

### Fase 1: Infraestrutura Base
1. **Docker Compose** — adicionar Redis ao docker-compose.yml
2. **Prisma Schema** — criar todas as tabelas acima
3. **Better Auth** — configurar no NestJS + Next.js (Google + Discord OAuth)

### Fase 2: Core Features
4. **UserModule** — CRUD de perfil, vincular Riot Account (validação via API)
5. **FriendshipModule** — enviar/aceitar/rejeitar pedidos de amizade
6. **ChampionshipModule** — CRUD campeonatos, convites, configuração de pesos

### Fase 3: Integração Riot API
7. **RiotModule** — HTTP client com headers de rate limit, error handling
8. **CacheModule** — Redis service para cache de dados Riot
9. **QueueModule** — BullMQ setup com rate limiter (15 req/s)
10. **MatchModule** — workers de polling, cálculo de pontuação

### Fase 4: Frontend
11. **Pages** — login, dashboard, perfil, campeonatos, ranking
12. **API integration** — chamadas ao backend NestJS

---

## Arquivos Críticos a Modificar/Criar

### Existentes (modificar)
- `/apps/api/prisma/schema.prisma` — schema completo
- `/apps/api/src/app.module.ts` — importar novos módulos
- `/apps/api/src/main.ts` — configurar CORS, validação
- `/apps/api/package.json` — novas dependências
- `/apps/web/package.json` — Better Auth client
- `/docker-compose.yml` — adicionar Redis

### Novos (criar)
- `/apps/api/src/auth/` — AuthModule, guards, strategies
- `/apps/api/src/user/` — UserModule, controller, service
- `/apps/api/src/friendship/` — FriendshipModule
- `/apps/api/src/championship/` — ChampionshipModule
- `/apps/api/src/riot/` — RiotModule, client, types
- `/apps/api/src/match/` — MatchModule, scoring service
- `/apps/api/src/queue/` — QueueModule, processors
- `/apps/api/src/cache/` — CacheModule, Redis service

---

## Dependências a Instalar

### Backend (apps/api)
```
better-auth @better-auth/prisma     # auth
bullmq ioredis                       # queue + cache
axios                                # HTTP client Riot API
@nestjs/schedule                     # cron jobs
@nestjs/bullmq                       # BullMQ integration
class-validator class-transformer    # validação DTOs
```

### Frontend (apps/web)
```
better-auth                          # auth client
```

---

## Verificação

1. **Auth**: Login via Google/Discord, sessão persistida, logout funciona
2. **Riot Account**: Vincular conta com Riot ID válido, PUUID salvo
3. **Amizades**: Enviar pedido, aceitar, listar amigos
4. **Campeonato**: Criar, convidar amigos, aceitar convite
5. **Polling**: Verificar que jobs BullMQ executam a cada 5 min para campeonatos ACTIVE
6. **Rate Limiting**: Monitorar via Bull Board que requests ficam dentro de 15/s
7. **Pontuação**: Após uma partida ranked, pontos aparecem no ranking do campeonato
8. **Cache**: Verificar Redis keys com TTLs corretos
9. **Docker**: `docker compose up` sobe tudo (Postgres + Redis + API + Web)
