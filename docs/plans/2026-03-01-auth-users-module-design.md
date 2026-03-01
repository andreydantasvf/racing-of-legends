# Design: Auth Module + Users Module

**Data:** 2026-03-01
**Fase:** 1 (Infraestrutura Base) + 2 (Core Features — parcial)
**Escopo:** Completar módulo de auth (Google + Discord OAuth) e implementar módulo de usuários com CRUD de perfil e vinculação de conta Riot.

---

## Decisões de Design

- **Auth:** Apenas OAuth (Google + Discord). Sem email/password nesta fase.
- **Users:** Perfil próprio + vincular Riot Account (stub sem chamada à API Riot).
- **Prisma Schema:** Apenas tabelas necessárias para esta fase (Better Auth + RiotAccount).
- **Guard:** `AuthGuard` global via `AuthModule.forRoot({ isGlobal: true })`. Rotas públicas usam `@AllowAnonymous()`.
- **Repository Pattern:** Classe abstrata como contrato + implementação Prisma. Todos os módulos com acesso ao banco seguem este padrão.
- **Auto-registro:** Better Auth cria o usuário automaticamente no primeiro login OAuth (comportamento nativo).

---

## 1. Prisma Schema

### Tabelas Better Auth (geradas pelo CLI)

```prisma
model User {
  id            String    @id
  name          String
  email         String    @unique
  emailVerified Boolean
  image         String?
  createdAt     DateTime
  updatedAt     DateTime
  sessions      Session[]
  accounts      Account[]
  riotAccounts  RiotAccount[]

  @@map("user")
}

model Session {
  id        String   @id
  expiresAt DateTime
  token     String   @unique
  createdAt DateTime
  updatedAt DateTime
  ipAddress String?
  userAgent String?
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("session")
}

model Account {
  id                    String    @id
  accountId             String
  providerId            String
  userId                String
  user                  User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  accessToken           String?
  refreshToken          String?
  idToken               String?
  accessTokenExpiresAt  DateTime?
  refreshTokenExpiresAt DateTime?
  scope                 String?
  password              String?
  createdAt             DateTime
  updatedAt             DateTime

  @@map("account")
}

model Verification {
  id         String    @id
  identifier String
  value      String
  expiresAt  DateTime
  createdAt  DateTime?
  updatedAt  DateTime?

  @@map("verification")
}
```

### Tabela da Aplicação

```prisma
model RiotAccount {
  id             String   @id @default(uuid())
  userId         String
  user           User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  gameName       String
  tagLine        String
  puuid          String?  @unique
  summonerId     String?
  region         String
  profileIconId  Int?
  summonerLevel  Int?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  @@map("riot_account")
}
```

**Nota:** `@@map("users")` no modelo atual muda para `@@map("user")` (Better Auth espera tabelas singulares).

---

## 2. Auth Module

**Arquivo:** `apps/api/src/modules/auth/auth.ts`

```typescript
betterAuth({
  database: prismaAdapter(prisma, { provider: 'postgresql' }),
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
    discord: {
      clientId: process.env.DISCORD_CLIENT_ID!,
      clientSecret: process.env.DISCORD_CLIENT_SECRET!,
    },
  },
})
```

**`app.module.ts`:**
```typescript
AuthModule.forRoot({ auth, isGlobal: true })
```

**Variáveis de ambiente (`.env.example`):**
```
DATABASE_URL=postgresql://user:pass@localhost:5432/racing_of_legends
BETTER_AUTH_SECRET=                    # openssl rand -base64 32
BETTER_AUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
DISCORD_CLIENT_ID=
DISCORD_CLIENT_SECRET=
```

**Rotas expostas automaticamente:**
- `GET/POST /api/auth/**` — gerenciado pelo `@thallesp/nestjs-better-auth`

---

## 3. Users Module

### Estrutura de Arquivos

```
apps/api/src/modules/users/
  users.module.ts
  users.controller.ts
  users.service.ts
  repository/
    user.repository.ts                  ← classe abstrata
    prisma-user.repository.ts           ← implementação Prisma
    riot-account.repository.ts          ← classe abstrata
    prisma-riot-account.repository.ts   ← implementação Prisma
  dto/
    update-user.dto.ts
    link-riot-account.dto.ts
```

### Endpoints

| Método | Rota | Descrição | Status |
|--------|------|-----------|--------|
| `GET` | `/users/me` | Perfil + riot accounts | 200 |
| `PATCH` | `/users/me` | Atualiza nome e/ou imagem | 200 |
| `POST` | `/users/me/riot-account` | Vincula conta Riot (stub) | 201 |

### DTOs

**`UpdateUserDto`:**
```typescript
{
  name?: string   // @IsString(), @IsOptional(), @MinLength(2), @MaxLength(50)
  image?: string  // @IsUrl(), @IsOptional()
}
```

**`LinkRiotAccountDto`:**
```typescript
{
  gameName: string  // @IsString(), @MinLength(3), @MaxLength(16)
  tagLine: string   // @IsString(), @MinLength(2), @MaxLength(5)
  region: string    // @IsEnum(RiotRegion)
}

enum RiotRegion {
  BR1 = 'BR1', NA1 = 'NA1', EUW1 = 'EUW1',
  EUNE1 = 'EUNE1', KR = 'KR', JP1 = 'JP1',
  LA1 = 'LA1', LA2 = 'LA2', OC1 = 'OC1', TR1 = 'TR1'
}
```

### Repository Pattern

```typescript
// user.repository.ts (abstrato)
abstract class UserRepository {
  abstract findById(id: string): Promise<User | null>
  abstract findWithRiotAccounts(id: string): Promise<UserWithRiotAccounts | null>
  abstract update(id: string, data: UpdateUserData): Promise<User>
}

// riot-account.repository.ts (abstrato)
abstract class RiotAccountRepository {
  abstract create(data: CreateRiotAccountData): Promise<RiotAccount>
  abstract findByUserId(userId: string): Promise<RiotAccount[]>
  abstract findByPuuid(puuid: string): Promise<RiotAccount | null>
}
```

**Injeção no módulo:**
```typescript
providers: [
  { provide: UserRepository, useClass: PrismaUserRepository },
  { provide: RiotAccountRepository, useClass: PrismaRiotAccountRepository },
  UsersService,
]
```

### Comportamento do POST /users/me/riot-account

- Valida `gameName`, `tagLine`, `region` via DTO
- Salva na tabela `riot_account` com `puuid: null` (stub — PUUID será preenchido quando RiotModule for implementado na Fase 3)
- Retorna `409 Conflict` se já existe uma conta com o mesmo `gameName+tagLine` para o usuário
- Retorna `201 Created` com os dados salvos

---

## Arquivos a Criar/Modificar

### Modificar
- `apps/api/prisma/schema.prisma` — schema completo desta fase
- `apps/api/src/modules/auth/auth.ts` — adicionar social providers
- `apps/api/src/app.module.ts` — `isGlobal: true`, importar UsersModule
- `apps/api/src/main.ts` — adicionar ValidationPipe global, CORS

### Criar
- `apps/api/.env.example`
- `apps/api/src/modules/users/users.module.ts`
- `apps/api/src/modules/users/users.controller.ts`
- `apps/api/src/modules/users/users.service.ts`
- `apps/api/src/modules/users/repository/user.repository.ts`
- `apps/api/src/modules/users/repository/prisma-user.repository.ts`
- `apps/api/src/modules/users/repository/riot-account.repository.ts`
- `apps/api/src/modules/users/repository/prisma-riot-account.repository.ts`
- `apps/api/src/modules/users/dto/update-user.dto.ts`
- `apps/api/src/modules/users/dto/link-riot-account.dto.ts`
