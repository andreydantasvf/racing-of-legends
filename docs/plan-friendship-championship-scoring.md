# Plano: Friendship, Championship, Match Polling e Scoring

## Contexto

O projeto já tem: Auth (Google/Discord), User CRUD, Riot Account (vinculação + verificação por ícone), infraestrutura de fila/cache/rate-limiting para Riot API. Agora precisamos implementar o core do produto: sistema de amizades, campeonatos entre amigos, polling de partidas ranked e cálculo de pontuação.

---

## Fases de implementação

| Fase | Módulo                                        | Depende de                                        |
| ---- | --------------------------------------------- | ------------------------------------------------- |
| 1    | FriendshipModule                              | UserModule                                        |
| 2    | ChampionshipModule (CRUD + Members)           | FriendshipModule, RiotAccountModule               |
| 3    | MatchModule (schema + Riot API match methods) | RiotApiService                                    |
| 4    | Match Polling + Scoring                       | MatchModule, ChampionshipModule, @nestjs/schedule |

---

## Schema Prisma (novas tabelas)

### Friendship

```prisma
model Friendship {
  id          String   @id @default(uuid())
  requesterId String
  requester   User     @relation("friendshipRequester", fields: [requesterId], references: [id], onDelete: Cascade)
  addresseeId String
  addressee   User     @relation("friendshipAddressee", fields: [addresseeId], references: [id], onDelete: Cascade)
  status      String   @default("PENDING") // PENDING, ACCEPTED, REJECTED
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@unique([requesterId, addresseeId])
  @@index([addresseeId])
  @@map("friendship")
}
```

### Championship

```prisma
model Championship {
  id             String   @id @default(uuid())
  name           String
  ownerId        String
  owner          User     @relation(fields: [ownerId], references: [id], onDelete: Cascade)
  startDate      DateTime
  endDate        DateTime
  status         String   @default("DRAFT") // DRAFT, ACTIVE, FINISHED
  gameMode       String   @default("RANKED_SOLO_5x5")
  killPoints     Float    @default(3)
  deathPoints    Float    @default(-1)
  assistPoints   Float    @default(1)
  winPoints      Float    @default(5)
  csPerMinPoints Float    @default(0.5)
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
  members        ChampionshipMember[]

  @@index([ownerId])
  @@map("championship")
}
```

### ChampionshipMember

```prisma
model ChampionshipMember {
  id              String       @id @default(uuid())
  championshipId  String
  championship    Championship @relation(fields: [championshipId], references: [id], onDelete: Cascade)
  userId          String
  user            User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  riotAccountId   String
  riotAccount     RiotAccount  @relation(fields: [riotAccountId], references: [id])
  role            String       @default("MEMBER") // OWNER, MEMBER
  inviteStatus    String       @default("PENDING") // PENDING, ACCEPTED, DECLINED
  totalPoints     Float        @default(0)
  createdAt       DateTime     @default(now())
  updatedAt       DateTime     @updatedAt
  scores          ChampionshipMatchScore[]

  @@unique([championshipId, userId])
  @@index([userId])
  @@map("championship_member")
}
```

### Match

```prisma
model Match {
  id            String   @id @default(uuid())
  riotMatchId   String   @unique
  gameStartTime DateTime
  gameDuration  Int      // seconds
  gameMode      String
  queueId       Int
  platformId    String
  createdAt     DateTime @default(now())
  participants  MatchParticipant[]

  @@map("match")
}
```

### MatchParticipant

```prisma
model MatchParticipant {
  id                   String  @id @default(uuid())
  matchId              String
  match                Match   @relation(fields: [matchId], references: [id], onDelete: Cascade)
  puuid                String
  championName         String
  kills                Int
  deaths               Int
  assists              Int
  totalMinionsKilled   Int
  neutralMinionsKilled Int
  win                  Boolean
  createdAt            DateTime @default(now())
  scores               ChampionshipMatchScore[]

  @@unique([matchId, puuid])
  @@index([puuid])
  @@map("match_participant")
}
```

### ChampionshipMatchScore

```prisma
model ChampionshipMatchScore {
  id                   String             @id @default(uuid())
  championshipMemberId String
  championshipMember   ChampionshipMember @relation(fields: [championshipMemberId], references: [id], onDelete: Cascade)
  matchParticipantId   String
  matchParticipant     MatchParticipant   @relation(fields: [matchParticipantId], references: [id])
  points               Float
  breakdown            Json               // { kills: 24, deaths: -3, assists: 12, cs: 5.2, win: 5 }
  createdAt            DateTime           @default(now())

  @@unique([championshipMemberId, matchParticipantId])
  @@map("championship_match_score")
}
```

**Relações no User (adicionar):**

```prisma
// No model User, adicionar:
sentFriendRequests     Friendship[] @relation("friendshipRequester")
receivedFriendRequests Friendship[] @relation("friendshipAddressee")
championships          Championship[]
championshipMembers    ChampionshipMember[]
```

**Relações no RiotAccount (adicionar):**

```prisma
// No model RiotAccount, adicionar:
championshipMembers ChampionshipMember[]
```

---

## Fase 1 — FriendshipModule

### Estrutura

```
modules/friendship/
  friendship.module.ts
  friendship.controller.ts
  friendship.service.ts
  repositories/
    friendship.repository.ts
    prisma-friendship.repository.ts
  dto/
    create-friendship.dto.ts
    friendship-response.dto.ts
```

### Endpoints

| Método | Rota                    | Descrição                          | Throttle |
| ------ | ----------------------- | ---------------------------------- | -------- |
| POST   | /friendships            | Enviar pedido de amizade           | default  |
| GET    | /friendships            | Listar amigos (ACCEPTED)           | default  |
| GET    | /friendships/pending    | Pedidos recebidos pendentes        | default  |
| GET    | /friendships/sent       | Pedidos enviados                   | default  |
| PATCH  | /friendships/:id/accept | Aceitar pedido                     | default  |
| PATCH  | /friendships/:id/reject | Rejeitar pedido                    | default  |
| DELETE | /friendships/:id        | Desfazer amizade / cancelar pedido | default  |

### DTOs

**CreateFriendshipDto:**

```typescript
{
  addresseeId: string;
} // @IsNotEmpty @IsString @IsUUID
```

**FriendshipResponseDto:**

```typescript
{
  id: string;
  requester: {
    (id, name, image);
  } // UserSummaryDto
  addressee: {
    (id, name, image);
  }
  status: string;
  createdAt: Date;
}
```

**UserSummaryDto** (reutilizável, em `modules/user/dto/`):

```typescript
{ id: string, name: string, image: string | null }
```

### Repository

```typescript
abstract class FriendshipRepository {
  abstract findById(id: string): Promise<Friendship | null>;
  abstract findByUsers(
    requesterId: string,
    addresseeId: string
  ): Promise<Friendship | null>;
  abstract findFriends(userId: string): Promise<Friendship[]>;
  abstract findPendingReceived(userId: string): Promise<Friendship[]>;
  abstract findPendingSent(userId: string): Promise<Friendship[]>;
  abstract create(data: {
    requesterId: string;
    addresseeId: string;
  }): Promise<Friendship>;
  abstract updateStatus(id: string, status: string): Promise<Friendship>;
  abstract delete(id: string): Promise<void>;
  abstract areFriends(userIdA: string, userIdB: string): Promise<boolean>;
}
```

`PrismaFriendshipRepository`: queries com `include: { requester: true, addressee: true }` para retornar dados do user nas listagens. `areFriends` checa status ACCEPTED em ambas direções (A→B ou B→A).

### Regras de negócio (service)

- **create**: Não pode enviar para si mesmo → `BadRequestException`. Verifica se já existe amizade (qualquer direção) → `ConflictException`. Verifica se addressee existe → `NotFoundException`.
- **accept/reject**: Só o addressee pode aceitar/rejeitar. Só pedidos PENDING.
- **delete**: Ambas as partes podem deletar. Requester cancela pedido PENDING; qualquer um desfaz ACCEPTED.
- **areFriends(userA, userB)**: Método público exportado para uso do ChampionshipModule.

### Swagger

Tag: `friendships` / `Pedidos de amizade e lista de amigos`

---

## Fase 2 — ChampionshipModule (CRUD + Members)

### Estrutura

```
modules/championship/
  championship.module.ts
  championship.controller.ts
  championship.service.ts
  championship-member.controller.ts
  championship-member.service.ts
  repositories/
    championship.repository.ts
    prisma-championship.repository.ts
    championship-member.repository.ts
    prisma-championship-member.repository.ts
  dto/
    create-championship.dto.ts
    update-championship.dto.ts
    championship-response.dto.ts
    invite-member.dto.ts
    championship-member-response.dto.ts
    leaderboard-entry.dto.ts
```

### Endpoints — Championship CRUD

| Método | Rota                        | Descrição                   | Regra                                            |
| ------ | --------------------------- | --------------------------- | ------------------------------------------------ |
| POST   | /championships              | Criar campeonato            | Owner auto-adicionado como membro OWNER/ACCEPTED |
| GET    | /championships              | Listar meus campeonatos     | Filtro por status opcional                       |
| GET    | /championships/:id          | Detalhes + leaderboard      | Qualquer membro pode ver                         |
| PATCH  | /championships/:id          | Editar (nome, datas, pesos) | Só owner, só DRAFT                               |
| DELETE | /championships/:id          | Excluir                     | Só owner, só DRAFT                               |
| POST   | /championships/:id/activate | DRAFT → ACTIVE              | Só owner, mín. 2 membros ACCEPTED                |
| POST   | /championships/:id/finish   | ACTIVE → FINISHED           | Só owner                                         |

### Endpoints — Members

| Método | Rota                                         | Descrição                  | Regra                                                                   |
| ------ | -------------------------------------------- | -------------------------- | ----------------------------------------------------------------------- |
| POST   | /championships/:id/members                   | Convidar membro            | Só owner, só amigo ACCEPTED, convidado deve ter riot account verificada |
| GET    | /championships/:id/members                   | Listar membros + pontuação | Qualquer membro                                                         |
| PATCH  | /championships/:id/members/:memberId/accept  | Aceitar convite            | Só o convidado                                                          |
| PATCH  | /championships/:id/members/:memberId/decline | Recusar convite            | Só o convidado                                                          |
| DELETE | /championships/:id/members/:memberId         | Remover/sair               | Owner remove; membro sai. Não pode sair de ACTIVE                       |

### DTOs

**CreateChampionshipDto:**

```typescript
{
  name: string           // @IsNotEmpty @MaxLength(100)
  startDate: Date        // @IsDateString
  endDate: Date          // @IsDateString
  gameMode?: string      // @IsOptional @IsEnum(GameMode)
  killPoints?: number    // @IsOptional @IsNumber @Min(-10) @Max(10)
  deathPoints?: number
  assistPoints?: number
  winPoints?: number
  csPerMinPoints?: number
}
```

**UpdateChampionshipDto:**

```typescript
// Mesmo que Create mas tudo @IsOptional (PartialType ou manual)
```

**ChampionshipResponseDto:**

```typescript
{
  id, name, ownerId, startDate, endDate, status, gameMode,
  killPoints, deathPoints, assistPoints, winPoints, csPerMinPoints,
  memberCount: number,  // count de membros ACCEPTED
  createdAt, updatedAt
}
```

**InviteMemberDto:**

```typescript
{
  userId: string;
} // @IsNotEmpty @IsUUID
```

**ChampionshipMemberResponseDto:**

```typescript
{
  id, userId, role, inviteStatus, totalPoints,
  user: UserSummaryDto,
  riotAccount: { gameName, tagLine, region, profileIconId }
}
```

**LeaderboardEntryDto:**

```typescript
{
  rank: number,
  member: ChampionshipMemberResponseDto,
  recentScores: ChampionshipScoreResponseDto[]  // últimas 5 partidas
}
```

### Repositories

**ChampionshipRepository:**

```typescript
abstract class ChampionshipRepository {
  abstract findById(id: string): Promise<Championship | null>;
  abstract findByUserId(
    userId: string,
    status?: string
  ): Promise<Championship[]>;
  abstract create(data: CreateChampionshipData): Promise<Championship>;
  abstract update(
    id: string,
    data: UpdateChampionshipData
  ): Promise<Championship>;
  abstract delete(id: string): Promise<void>;
}
```

**ChampionshipMemberRepository:**

```typescript
abstract class ChampionshipMemberRepository {
  abstract findById(id: string): Promise<ChampionshipMember | null>;
  abstract findByChampionshipId(
    championshipId: string
  ): Promise<ChampionshipMember[]>;
  abstract findByChampionshipAndUser(
    championshipId: string,
    userId: string
  ): Promise<ChampionshipMember | null>;
  abstract findAcceptedByChampionshipId(
    championshipId: string
  ): Promise<ChampionshipMember[]>;
  abstract create(data: CreateMemberData): Promise<ChampionshipMember>;
  abstract updateStatus(
    id: string,
    status: string
  ): Promise<ChampionshipMember>;
  abstract updatePoints(
    id: string,
    totalPoints: number
  ): Promise<ChampionshipMember>;
  abstract delete(id: string): Promise<void>;
  abstract countAccepted(championshipId: string): Promise<number>;
}
```

### Regras de negócio

**Championship CRUD:**

- `create`: Valida que owner tem riot account verificada. Cria o championship + auto-adiciona owner como membro com `role: OWNER, inviteStatus: ACCEPTED`.
- `update`: Só owner. Só DRAFT. Valida `endDate > startDate`.
- `delete`: Só owner. Só DRAFT.
- `activate`: Só owner. Só DRAFT. Verifica `countAccepted >= 2` (incluindo owner). Muda status para ACTIVE.
- `finish`: Só owner. Só ACTIVE. Muda status para FINISHED.

**Members:**

- `invite`: Só owner pode convidar. Verifica `areFriends(ownerId, userId)` → `ForbiddenException('Must be friends')`. Verifica convidado tem riot account verificada → `BadRequestException('User must have a verified Riot account')`. Só em DRAFT ou ACTIVE.
- `accept`: Só o próprio convidado. Só PENDING.
- `decline`: Só o próprio convidado. Só PENDING.
- `remove/leave`: Owner pode remover membros (não a si mesmo). Membro pode sair. Em ACTIVE, ninguém pode sair/ser removido → `ConflictException('Cannot leave an active championship')`.

### Guards/Helpers

Em vez de guards dedicados, usar métodos no service:

- `assertOwner(championshipId, userId)` — lança `ForbiddenException`
- `assertMember(championshipId, userId)` — lança `ForbiddenException`
- `assertStatus(championship, expectedStatus)` — lança `ConflictException`

### Swagger

Tags: `championships` / `Campeonatos entre amigos`, `championship-members` / `Membros do campeonato`

Alternativa mais limpa: um único controller com rotas aninhadas:

- `ChampionshipController` para CRUD + status transitions
- `ChampionshipMemberController` para member management (mesmo módulo)

---

## Fase 3 — MatchModule (Schema + Riot API)

### Dependência

```bash
pnpm --filter api add @nestjs/schedule
```

### Novos métodos no RiotApiService (`shared/riot/riot-api.service.ts`)

```typescript
async getMatchIdsByPuuid(
  region: RiotRegion,
  puuid: string,
  options?: { startTime?: number; queue?: number; count?: number }
): Promise<string[]>

async getMatchById(
  region: RiotRegion,
  matchId: string
): Promise<RiotMatchResponse | null>
```

Cache keys já existem: `RiotCacheService.matchIdsKey()` (TTL 5min) e `RiotCacheService.matchDetailKey()` (TTL 24h).

### Novos tipos (`shared/riot/riot-api.types.ts`)

```typescript
export interface RiotMatchResponse {
  metadata: {
    matchId: string;
    participants: string[]; // PUUIDs
  };
  info: {
    gameDuration: number; // seconds
    gameStartTimestamp: number; // epoch ms
    queueId: number;
    platformId: string;
    gameMode: string;
    participants: RiotMatchParticipant[];
  };
}

export interface RiotMatchParticipant {
  puuid: string;
  championName: string;
  kills: number;
  deaths: number;
  assists: number;
  totalMinionsKilled: number;
  neutralMinionsKilled: number;
  win: boolean;
  riotIdGameName: string;
  riotIdTagline: string;
  teamPosition: string;
}
```

### Estrutura do módulo

```
modules/match/
  match.module.ts
  match.service.ts
  repositories/
    match.repository.ts
    prisma-match.repository.ts
    match-participant.repository.ts
    prisma-match-participant.repository.ts
  dto/
    match-response.dto.ts
    match-participant-response.dto.ts
```

### MatchService

- `findOrFetchMatch(region, riotMatchId)`: Busca no DB; se não existir, busca na Riot API, salva Match + MatchParticipants, retorna.
- `findByRiotMatchId(riotMatchId)`: Busca no DB.
- `getRecentMatchIds(region, puuid, startTime, queueId)`: Busca match IDs via Riot API.

### Sem controller público por enquanto

Matches são consumidos internamente pelo sistema de scoring. Endpoints públicos de match serão adicionados quando implementarmos o leaderboard detalhado (GET /championships/:id/matches).

---

## Fase 4 — Match Polling + Scoring

### Estrutura adicional no ChampionshipModule

```
modules/championship/
  championship-score.service.ts         ← cálculo de pontos
  championship-polling.service.ts       ← CRON job
  repositories/
    championship-match-score.repository.ts
    prisma-championship-match-score.repository.ts
```

### CRON Job — `ChampionshipPollingService`

```
@Cron(CronExpression.EVERY_5_MINUTES)
async pollActiveChampionships()
```

**Fluxo:**

1. Query todos os championships com `status = ACTIVE`
2. Para cada championship, query membros ACCEPTED com riot account
3. Para cada membro:
   a. `matchService.getRecentMatchIds(region, puuid, startTime, queueFilter)`
   — prioridade `NORMAL` na fila (não CRITICAL)
   b. Filtra match IDs já processados (check no DB: ChampionshipMatchScore)
   c. Para cada match novo:
   - `matchService.findOrFetchMatch(region, matchId)` — prioridade `NORMAL`
   - Encontra o MatchParticipant do membro (by puuid)
   - `scoreService.calculateAndSave(championshipMember, matchParticipant, championship)`

### ChampionshipScoreService

```typescript
calculateScore(participant: MatchParticipant, championship: Championship): {
  points: number;
  breakdown: Record<string, number>;
}
```

**Fórmula:**

```
kills * killPoints
+ deaths * deathPoints
+ assists * assistPoints
+ win ? winPoints : 0
+ (totalMinionsKilled + neutralMinionsKilled) / (gameDuration / 60) * csPerMinPoints
```

**Breakdown JSON:**

```json
{
  "kills": 24, // 8 kills * 3 pts
  "deaths": -3, // 3 deaths * -1 pt
  "assists": 12, // 12 assists * 1 pt
  "win": 5, // win * 5 pts
  "cs": 4.5 // 7.2 cs/min * 0.5 pts
}
```

**Método completo:**

```typescript
async calculateAndSave(
  member: ChampionshipMember,
  matchParticipant: MatchParticipant,
  championship: Championship
): Promise<ChampionshipMatchScore>
```

1. Calcula pontos
2. Cria `ChampionshipMatchScore` no DB
3. Atualiza `member.totalPoints` (soma todos os scores do membro)

### Prioridades na fila para polling

As chamadas do polling usam `RiotJobPriority.NORMAL` (5) em vez de `CRITICAL` (1). Isso garante que ações do usuário (verificação de conta, refresh) sempre têm prioridade sobre o polling automático de background.

Para isso, o `RiotApiService` precisa aceitar um parâmetro de prioridade opcional:

```typescript
async getMatchIdsByPuuid(region, puuid, options?, priority = RiotJobPriority.CRITICAL)
async getMatchById(region, matchId, priority = RiotJobPriority.CRITICAL)
```

O polling chama com `RiotJobPriority.NORMAL`.

### Auto-finish

Quando a data do `endDate` passa, o CRON marca o championship como FINISHED automaticamente. Verifica no início de cada poll: `if (championship.endDate < now) → updateStatus(FINISHED)`.

---

## Dependências novas

```bash
pnpm --filter api add @nestjs/schedule
```

---

## Registros em `app.module.ts`

```typescript
imports: [
  // ... existing
  ScheduleModule.forRoot(), // @nestjs/schedule
  FriendshipModule,
  ChampionshipModule,
  MatchModule
];
```

## Tags Swagger em `main.ts`

```typescript
.addTag('friendships', 'Pedidos de amizade e lista de amigos')
.addTag('championships', 'Campeonatos entre amigos')
.addTag('championship-members', 'Membros e convites do campeonato')
```

---

## Ordem de implementação detalhada

### Fase 1 — FriendshipModule

1. Atualizar schema Prisma (Friendship + relations no User) → `prisma generate`
2. Criar `UserSummaryDto` em `modules/user/dto/`
3. Criar `friendship.repository.ts` + `prisma-friendship.repository.ts`
4. Criar DTOs (`create-friendship.dto.ts`, `friendship-response.dto.ts`)
5. Criar `friendship.service.ts`
6. Criar `friendship.controller.ts` com Swagger
7. Criar `friendship.module.ts` (importa UserModule para validação)
8. Registrar no `app.module.ts` + tag no `main.ts`
9. Build

### Fase 2 — ChampionshipModule

1. Atualizar schema Prisma (Championship, ChampionshipMember + relations) → `prisma generate`
2. Criar repositories (championship + championship-member)
3. Criar DTOs (create, update, response, invite, member-response, leaderboard)
4. Criar `championship.service.ts`
5. Criar `championship-member.service.ts`
6. Criar `championship.controller.ts` com Swagger
7. Criar `championship-member.controller.ts` com Swagger
8. Criar `championship.module.ts` (importa FriendshipModule, RiotAccountModule)
9. Registrar no `app.module.ts` + tags no `main.ts`
10. Build

### Fase 3 — MatchModule

1. Atualizar schema Prisma (Match, MatchParticipant, ChampionshipMatchScore) → `prisma generate`
2. Adicionar tipos `RiotMatchResponse` e `RiotMatchParticipant` em `riot-api.types.ts`
3. Adicionar métodos `getMatchIdsByPuuid` e `getMatchById` em `riot-api.service.ts`
4. Criar repositories (match + match-participant)
5. Criar DTOs
6. Criar `match.service.ts` (findOrFetchMatch, getRecentMatchIds)
7. Criar `match.module.ts`
8. Registrar no `app.module.ts`
9. Build

### Fase 4 — Polling + Scoring

1. Instalar `@nestjs/schedule`
2. Criar `championship-match-score.repository.ts` + prisma implementation
3. Criar `championship-score.service.ts` (fórmula de pontos)
4. Criar `championship-polling.service.ts` (CRON job)
5. Atualizar `championship.module.ts` com novos providers
6. Registrar `ScheduleModule.forRoot()` no `app.module.ts`
7. Build + testar polling com Redis/Riot API

---

## GameMode enum (queue IDs)

```typescript
// modules/championship/championship.constants.ts
export const GAME_MODE_QUEUE_MAP: Record<string, number> = {
  RANKED_SOLO_5x5: 420,
  RANKED_FLEX_5x5: 440
};
```

O `gameMode` do championship mapeia para o `queueId` da Riot API. O polling filtra partidas pelo queue correto.

---

## Verificação

### Fase 1

1. POST /friendships com addresseeId válido → 201
2. POST /friendships para si mesmo → 400
3. POST /friendships duplicado → 409
4. GET /friendships/pending pelo addressee → lista o pedido
5. PATCH /friendships/:id/accept → status ACCEPTED
6. GET /friendships → lista o amigo
7. DELETE /friendships/:id → desfaz amizade

### Fase 2

1. POST /championships → 201, owner auto-adicionado como membro
2. POST /championships/:id/members com userId de amigo → 201 convite
3. POST /championships/:id/members com não-amigo → 403
4. PATCH .../members/:id/accept → ACCEPTED
5. POST /championships/:id/activate com 2+ membros → ACTIVE
6. POST /championships/:id/activate com 1 membro → 400
7. GET /championships/:id → detalhes + leaderboard
8. DELETE /championships/:id em ACTIVE → 409

### Fase 3

1. RiotApiService.getMatchIdsByPuuid retorna array de IDs
2. RiotApiService.getMatchById retorna dados completos da partida
3. MatchService.findOrFetchMatch salva no banco e retorna

### Fase 4

1. CRON roda a cada 5min, encontra championships ACTIVE
2. Novas partidas são detectadas e processadas
3. ChampionshipMatchScore criado com breakdown correto
4. totalPoints do membro atualizado
5. GET /championships/:id mostra leaderboard ordenado por totalPoints
6. Championships com endDate passada são auto-finalizados
