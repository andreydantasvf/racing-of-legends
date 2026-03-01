# Auth + Users Module Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Completar o módulo de auth (Google + Discord OAuth via Better Auth) e implementar o módulo de usuários com CRUD de perfil próprio e vinculação de conta Riot (stub), usando repository pattern.

**Architecture:** `AuthModule` global com `AuthGuard` protegendo todas as rotas por padrão. `UsersModule` com repositories abstratos (contrato) + implementações Prisma. `PrismaService` extraído para `DatabaseModule` compartilhado.

**Tech Stack:** NestJS 11, Better Auth 1.5, `@thallesp/nestjs-better-auth@2.4`, Prisma 7 (PrismaPg driver adapter), PostgreSQL 16, class-validator, class-transformer.

**Design doc:** `docs/plans/2026-03-01-auth-users-module-design.md`

---

## Task 1: Prisma Schema

**Files:**
- Modify: `apps/api/prisma/schema.prisma`

### Step 1: Substituir schema completo

Abrir `apps/api/prisma/schema.prisma` e substituir todo o conteúdo por:

```prisma
generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String        @id
  name          String
  email         String        @unique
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

model RiotAccount {
  id            String   @id @default(uuid())
  userId        String
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  gameName      String
  tagLine       String
  puuid         String?  @unique
  summonerId    String?
  region        String
  profileIconId Int?
  summonerLevel Int?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  @@map("riot_account")
}
```

### Step 2: Gerar Prisma Client

```bash
cd apps/api && pnpm prisma:generate
```

Esperado: `Generated Prisma Client` sem erros.

### Step 3: Criar .env com DATABASE_URL para migrations

Criar `apps/api/.env` (não committar):

```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/racing_of_legends
BETTER_AUTH_SECRET=dev-secret-min-32-chars-change-in-production
BETTER_AUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=placeholder
GOOGLE_CLIENT_SECRET=placeholder
DISCORD_CLIENT_ID=placeholder
DISCORD_CLIENT_SECRET=placeholder
```

### Step 4: Rodar migration

```bash
cd apps/api && pnpm prisma:migrate
```

Quando pedir nome da migration: `init_auth_and_riot_account`

Esperado: migration aplicada com as 5 tabelas criadas.

### Step 5: Criar .env.example

Criar `apps/api/.env.example`:

```
DATABASE_URL=postgresql://user:pass@localhost:5432/racing_of_legends
BETTER_AUTH_SECRET=                    # openssl rand -base64 32
BETTER_AUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
DISCORD_CLIENT_ID=
DISCORD_CLIENT_SECRET=
```

### Step 6: Commit

```bash
git add apps/api/prisma/schema.prisma apps/api/.env.example
git commit -m "feat: add better-auth and riot-account prisma schema"
```

---

## Task 2: Database Module

**Files:**
- Create: `apps/api/src/database/database.module.ts`
- Modify: `apps/api/src/database/prisma.service.ts` (sem mudanças no código, apenas verificar)
- Modify: `apps/api/src/app.module.ts`

### Step 1: Criar DatabaseModule

Criar `apps/api/src/database/database.module.ts`:

```typescript
import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class DatabaseModule {}
```

### Step 2: Atualizar AppModule

Modificar `apps/api/src/app.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { AuthModule } from '@thallesp/nestjs-better-auth';
import { DatabaseModule } from './database/database.module';
import { auth } from './modules/auth/auth';

@Module({
  imports: [
    DatabaseModule,
    AuthModule.forRoot({ auth, isGlobal: true }),
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
```

**Nota:** `PrismaService` foi removido dos providers do AppModule — agora vive no `DatabaseModule` que é `@Global()`.

### Step 3: Commit

```bash
git add apps/api/src/database/database.module.ts apps/api/src/app.module.ts
git commit -m "feat: extract PrismaService into global DatabaseModule"
```

---

## Task 3: Auth Module — Completar configuração

**Files:**
- Modify: `apps/api/src/modules/auth/auth.ts`
- Modify: `apps/api/src/main.ts`

### Step 1: Completar auth.ts

Substituir conteúdo de `apps/api/src/modules/auth/auth.ts`:

```typescript
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { PrismaService } from '../../database/prisma.service';

const prisma = new PrismaService();

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: 'postgresql',
  }),
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
    discord: {
      clientId: process.env.DISCORD_CLIENT_ID as string,
      clientSecret: process.env.DISCORD_CLIENT_SECRET as string,
    },
  },
});
```

**Nota:** `new PrismaService()` fora do DI é o padrão para Better Auth — ele precisa da instância na inicialização do módulo, antes do DI estar disponível.

### Step 2: Atualizar main.ts

Substituir conteúdo de `apps/api/src/main.ts`:

```typescript
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bodyParser: false,
    logger: ['error', 'warn', 'log'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.enableCors({
    origin: process.env.BETTER_AUTH_URL ?? 'http://localhost:3001',
    credentials: true,
  });

  await app.listen(process.env.PORT ?? 3000);
}

bootstrap();
```

### Step 3: Verificar que o app sobe sem erros

```bash
cd apps/api && pnpm dev
```

Esperado: `Application is running on: http://[::1]:3000` sem erros.

### Step 4: Commit

```bash
git add apps/api/src/modules/auth/auth.ts apps/api/src/main.ts
git commit -m "feat: complete auth module with google and discord oauth"
```

---

## Task 4: Users DTOs

**Files:**
- Create: `apps/api/src/modules/users/dto/update-user.dto.ts`
- Create: `apps/api/src/modules/users/dto/link-riot-account.dto.ts`

### Step 1: Criar diretório

```bash
mkdir -p apps/api/src/modules/users/dto
mkdir -p apps/api/src/modules/users/repository
```

### Step 2: Criar UpdateUserDto

Criar `apps/api/src/modules/users/dto/update-user.dto.ts`:

```typescript
import { IsOptional, IsString, IsUrl, MaxLength, MinLength } from 'class-validator';

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  name?: string;

  @IsOptional()
  @IsUrl()
  image?: string;
}
```

### Step 3: Criar LinkRiotAccountDto

Criar `apps/api/src/modules/users/dto/link-riot-account.dto.ts`:

```typescript
import { IsEnum, IsString, MaxLength, MinLength } from 'class-validator';

export enum RiotRegion {
  BR1 = 'BR1',
  NA1 = 'NA1',
  EUW1 = 'EUW1',
  EUNE1 = 'EUNE1',
  KR = 'KR',
  JP1 = 'JP1',
  LA1 = 'LA1',
  LA2 = 'LA2',
  OC1 = 'OC1',
  TR1 = 'TR1',
  RU = 'RU',
  PH2 = 'PH2',
  SG2 = 'SG2',
  TH2 = 'TH2',
  TW2 = 'TW2',
  VN2 = 'VN2',
}

export class LinkRiotAccountDto {
  @IsString()
  @MinLength(3)
  @MaxLength(16)
  gameName: string;

  @IsString()
  @MinLength(2)
  @MaxLength(5)
  tagLine: string;

  @IsEnum(RiotRegion)
  region: RiotRegion;
}
```

### Step 4: Commit

```bash
git add apps/api/src/modules/users/
git commit -m "feat: add users DTOs with validation"
```

---

## Task 5: User Repository

**Files:**
- Create: `apps/api/src/modules/users/repository/user.repository.ts`
- Create: `apps/api/src/modules/users/repository/prisma-user.repository.ts`

### Step 1: Criar classe abstrata

Criar `apps/api/src/modules/users/repository/user.repository.ts`:

```typescript
export type UpdateUserData = {
  name?: string;
  image?: string;
};

export type UserWithRiotAccounts = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  createdAt: Date;
  riotAccounts: {
    id: string;
    gameName: string;
    tagLine: string;
    region: string;
    puuid: string | null;
    summonerLevel: number | null;
    profileIconId: number | null;
    createdAt: Date;
  }[];
};

export abstract class UserRepository {
  abstract findById(id: string): Promise<{ id: string; name: string; email: string; image: string | null; createdAt: Date } | null>;
  abstract findWithRiotAccounts(id: string): Promise<UserWithRiotAccounts | null>;
  abstract update(id: string, data: UpdateUserData): Promise<{ id: string; name: string; email: string; image: string | null; createdAt: Date; updatedAt: Date }>;
}
```

### Step 2: Criar implementação Prisma

Criar `apps/api/src/modules/users/repository/prisma-user.repository.ts`:

```typescript
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import { UpdateUserData, UserRepository, UserWithRiotAccounts } from './user.repository';

@Injectable()
export class PrismaUserRepository extends UserRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, image: true, createdAt: true },
    });
  }

  findWithRiotAccounts(id: string): Promise<UserWithRiotAccounts | null> {
    return this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        createdAt: true,
        riotAccounts: {
          select: {
            id: true,
            gameName: true,
            tagLine: true,
            region: true,
            puuid: true,
            summonerLevel: true,
            profileIconId: true,
            createdAt: true,
          },
        },
      },
    });
  }

  update(id: string, data: UpdateUserData) {
    return this.prisma.user.update({
      where: { id },
      data,
      select: { id: true, name: true, email: true, image: true, createdAt: true, updatedAt: true },
    });
  }
}
```

### Step 3: Commit

```bash
git add apps/api/src/modules/users/repository/user.repository.ts \
        apps/api/src/modules/users/repository/prisma-user.repository.ts
git commit -m "feat: add user repository abstract class and prisma implementation"
```

---

## Task 6: Riot Account Repository

**Files:**
- Create: `apps/api/src/modules/users/repository/riot-account.repository.ts`
- Create: `apps/api/src/modules/users/repository/prisma-riot-account.repository.ts`

### Step 1: Criar classe abstrata

Criar `apps/api/src/modules/users/repository/riot-account.repository.ts`:

```typescript
export type CreateRiotAccountData = {
  userId: string;
  gameName: string;
  tagLine: string;
  region: string;
};

export type RiotAccountEntity = {
  id: string;
  userId: string;
  gameName: string;
  tagLine: string;
  region: string;
  puuid: string | null;
  summonerId: string | null;
  profileIconId: number | null;
  summonerLevel: number | null;
  createdAt: Date;
  updatedAt: Date;
};

export abstract class RiotAccountRepository {
  abstract create(data: CreateRiotAccountData): Promise<RiotAccountEntity>;
  abstract findByUserId(userId: string): Promise<RiotAccountEntity[]>;
  abstract findByUserIdAndGameName(userId: string, gameName: string, tagLine: string): Promise<RiotAccountEntity | null>;
}
```

### Step 2: Criar implementação Prisma

Criar `apps/api/src/modules/users/repository/prisma-riot-account.repository.ts`:

```typescript
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import { CreateRiotAccountData, RiotAccountEntity, RiotAccountRepository } from './riot-account.repository';

@Injectable()
export class PrismaRiotAccountRepository extends RiotAccountRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  create(data: CreateRiotAccountData): Promise<RiotAccountEntity> {
    return this.prisma.riotAccount.create({ data });
  }

  findByUserId(userId: string): Promise<RiotAccountEntity[]> {
    return this.prisma.riotAccount.findMany({ where: { userId } });
  }

  findByUserIdAndGameName(userId: string, gameName: string, tagLine: string): Promise<RiotAccountEntity | null> {
    return this.prisma.riotAccount.findFirst({
      where: { userId, gameName, tagLine },
    });
  }
}
```

### Step 3: Commit

```bash
git add apps/api/src/modules/users/repository/riot-account.repository.ts \
        apps/api/src/modules/users/repository/prisma-riot-account.repository.ts
git commit -m "feat: add riot-account repository abstract class and prisma implementation"
```

---

## Task 7: Users Service (TDD)

**Files:**
- Create: `apps/api/src/modules/users/users.service.spec.ts`
- Create: `apps/api/src/modules/users/users.service.ts`

### Step 1: Escrever os testes (failing)

Criar `apps/api/src/modules/users/users.service.spec.ts`:

```typescript
import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { LinkRiotAccountDto, RiotRegion } from './dto/link-riot-account.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { RiotAccountRepository } from './repository/riot-account.repository';
import { UserRepository } from './repository/user.repository';
import { UsersService } from './users.service';

const mockUser = {
  id: 'user-1',
  name: 'Test User',
  email: 'test@test.com',
  image: null,
  createdAt: new Date(),
};

const mockUserWithRiotAccounts = {
  ...mockUser,
  riotAccounts: [],
};

const mockRiotAccount = {
  id: 'riot-1',
  userId: 'user-1',
  gameName: 'TestPlayer',
  tagLine: 'BR1',
  region: 'BR1',
  puuid: null,
  summonerId: null,
  profileIconId: null,
  summonerLevel: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('UsersService', () => {
  let service: UsersService;
  let userRepository: jest.Mocked<UserRepository>;
  let riotAccountRepository: jest.Mocked<RiotAccountRepository>;

  beforeEach(async () => {
    const mockUserRepository: jest.Mocked<UserRepository> = {
      findById: jest.fn(),
      findWithRiotAccounts: jest.fn(),
      update: jest.fn(),
    };

    const mockRiotAccountRepository: jest.Mocked<RiotAccountRepository> = {
      create: jest.fn(),
      findByUserId: jest.fn(),
      findByUserIdAndGameName: jest.fn(),
    };

    const module = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: UserRepository, useValue: mockUserRepository },
        { provide: RiotAccountRepository, useValue: mockRiotAccountRepository },
      ],
    }).compile();

    service = module.get(UsersService);
    userRepository = module.get(UserRepository);
    riotAccountRepository = module.get(RiotAccountRepository);
  });

  describe('getProfile', () => {
    it('should return user with riot accounts', async () => {
      userRepository.findWithRiotAccounts.mockResolvedValue(mockUserWithRiotAccounts);

      const result = await service.getProfile('user-1');

      expect(result).toEqual(mockUserWithRiotAccounts);
      expect(userRepository.findWithRiotAccounts).toHaveBeenCalledWith('user-1');
    });

    it('should throw NotFoundException when user does not exist', async () => {
      userRepository.findWithRiotAccounts.mockResolvedValue(null);

      await expect(service.getProfile('missing-id')).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateProfile', () => {
    it('should update and return the user', async () => {
      const dto: UpdateUserDto = { name: 'New Name' };
      const updated = { ...mockUser, name: 'New Name', updatedAt: new Date() };
      userRepository.update.mockResolvedValue(updated);

      const result = await service.updateProfile('user-1', dto);

      expect(result).toEqual(updated);
      expect(userRepository.update).toHaveBeenCalledWith('user-1', dto);
    });
  });

  describe('linkRiotAccount', () => {
    const dto: LinkRiotAccountDto = {
      gameName: 'TestPlayer',
      tagLine: 'BR1',
      region: RiotRegion.BR1,
    };

    it('should create and return the riot account', async () => {
      riotAccountRepository.findByUserIdAndGameName.mockResolvedValue(null);
      riotAccountRepository.create.mockResolvedValue(mockRiotAccount);

      const result = await service.linkRiotAccount('user-1', dto);

      expect(result).toEqual(mockRiotAccount);
      expect(riotAccountRepository.create).toHaveBeenCalledWith({
        userId: 'user-1',
        gameName: dto.gameName,
        tagLine: dto.tagLine,
        region: dto.region,
      });
    });

    it('should throw ConflictException when riot account already linked', async () => {
      riotAccountRepository.findByUserIdAndGameName.mockResolvedValue(mockRiotAccount);

      await expect(service.linkRiotAccount('user-1', dto)).rejects.toThrow(ConflictException);
    });
  });
});
```

### Step 2: Rodar os testes (devem falhar)

```bash
cd apps/api && pnpm test --testPathPattern=users.service
```

Esperado: `FAIL` com `Cannot find module './users.service'`.

### Step 3: Implementar UsersService

Criar `apps/api/src/modules/users/users.service.ts`:

```typescript
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { LinkRiotAccountDto } from './dto/link-riot-account.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { RiotAccountRepository } from './repository/riot-account.repository';
import { UserRepository } from './repository/user.repository';

@Injectable()
export class UsersService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly riotAccountRepository: RiotAccountRepository,
  ) {}

  async getProfile(userId: string) {
    const user = await this.userRepository.findWithRiotAccounts(userId);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async updateProfile(userId: string, dto: UpdateUserDto) {
    return this.userRepository.update(userId, dto);
  }

  async linkRiotAccount(userId: string, dto: LinkRiotAccountDto) {
    const existing = await this.riotAccountRepository.findByUserIdAndGameName(
      userId,
      dto.gameName,
      dto.tagLine,
    );
    if (existing) {
      throw new ConflictException('Riot account already linked');
    }
    return this.riotAccountRepository.create({
      userId,
      gameName: dto.gameName,
      tagLine: dto.tagLine,
      region: dto.region,
    });
  }
}
```

### Step 4: Rodar os testes (devem passar)

```bash
cd apps/api && pnpm test --testPathPattern=users.service
```

Esperado: `PASS` com 5 testes verdes.

### Step 5: Commit

```bash
git add apps/api/src/modules/users/users.service.ts \
        apps/api/src/modules/users/users.service.spec.ts
git commit -m "feat: add users service with TDD"
```

---

## Task 8: Users Controller (TDD)

**Files:**
- Create: `apps/api/src/modules/users/users.controller.spec.ts`
- Create: `apps/api/src/modules/users/users.controller.ts`

### Step 1: Escrever os testes (failing)

Criar `apps/api/src/modules/users/users.controller.spec.ts`:

```typescript
import { Test } from '@nestjs/testing';
import { LinkRiotAccountDto, RiotRegion } from './dto/link-riot-account.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

const mockSession = {
  user: { id: 'user-1', name: 'Test', email: 'test@test.com' },
  session: { id: 'session-1', token: 'token' },
};

const mockProfile = {
  id: 'user-1',
  name: 'Test',
  email: 'test@test.com',
  image: null,
  createdAt: new Date(),
  riotAccounts: [],
};

describe('UsersController', () => {
  let controller: UsersController;
  let service: jest.Mocked<UsersService>;

  beforeEach(async () => {
    const mockService = {
      getProfile: jest.fn(),
      updateProfile: jest.fn(),
      linkRiotAccount: jest.fn(),
    };

    const module = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: mockService }],
    }).compile();

    controller = module.get(UsersController);
    service = module.get(UsersService);
  });

  describe('getMe', () => {
    it('should return the current user profile', async () => {
      service.getProfile.mockResolvedValue(mockProfile);

      const result = await controller.getMe(mockSession as any);

      expect(result).toEqual(mockProfile);
      expect(service.getProfile).toHaveBeenCalledWith('user-1');
    });
  });

  describe('updateMe', () => {
    it('should update and return the user', async () => {
      const dto: UpdateUserDto = { name: 'New Name' };
      const updated = { ...mockProfile, name: 'New Name', updatedAt: new Date() };
      service.updateProfile.mockResolvedValue(updated);

      const result = await controller.updateMe(mockSession as any, dto);

      expect(result).toEqual(updated);
      expect(service.updateProfile).toHaveBeenCalledWith('user-1', dto);
    });
  });

  describe('linkRiotAccount', () => {
    it('should link and return the riot account', async () => {
      const dto: LinkRiotAccountDto = { gameName: 'Player', tagLine: 'BR1', region: RiotRegion.BR1 };
      const account = { id: 'riot-1', userId: 'user-1', gameName: 'Player', tagLine: 'BR1', region: 'BR1', puuid: null, summonerId: null, profileIconId: null, summonerLevel: null, createdAt: new Date(), updatedAt: new Date() };
      service.linkRiotAccount.mockResolvedValue(account);

      const result = await controller.linkRiotAccount(mockSession as any, dto);

      expect(result).toEqual(account);
      expect(service.linkRiotAccount).toHaveBeenCalledWith('user-1', dto);
    });
  });
});
```

### Step 2: Rodar os testes (devem falhar)

```bash
cd apps/api && pnpm test --testPathPattern=users.controller
```

Esperado: `FAIL` com `Cannot find module './users.controller'`.

### Step 3: Implementar UsersController

Criar `apps/api/src/modules/users/users.controller.ts`:

```typescript
import { Body, Controller, Get, HttpCode, HttpStatus, Patch, Post } from '@nestjs/common';
import { Session, UserSession } from '@thallesp/nestjs-better-auth';
import { LinkRiotAccountDto } from './dto/link-riot-account.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  getMe(@Session() session: UserSession) {
    return this.usersService.getProfile(session.user.id);
  }

  @Patch('me')
  updateMe(@Session() session: UserSession, @Body() dto: UpdateUserDto) {
    return this.usersService.updateProfile(session.user.id, dto);
  }

  @Post('me/riot-account')
  @HttpCode(HttpStatus.CREATED)
  linkRiotAccount(@Session() session: UserSession, @Body() dto: LinkRiotAccountDto) {
    return this.usersService.linkRiotAccount(session.user.id, dto);
  }
}
```

### Step 4: Rodar os testes (devem passar)

```bash
cd apps/api && pnpm test --testPathPattern=users.controller
```

Esperado: `PASS` com 3 testes verdes.

### Step 5: Commit

```bash
git add apps/api/src/modules/users/users.controller.ts \
        apps/api/src/modules/users/users.controller.spec.ts
git commit -m "feat: add users controller with TDD"
```

---

## Task 9: Users Module + Wire ao AppModule

**Files:**
- Create: `apps/api/src/modules/users/users.module.ts`
- Modify: `apps/api/src/app.module.ts`

### Step 1: Criar UsersModule

Criar `apps/api/src/modules/users/users.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { RiotAccountRepository } from './repository/riot-account.repository';
import { UserRepository } from './repository/user.repository';
import { PrismaRiotAccountRepository } from './repository/prisma-riot-account.repository';
import { PrismaUserRepository } from './repository/prisma-user.repository';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  controllers: [UsersController],
  providers: [
    UsersService,
    { provide: UserRepository, useClass: PrismaUserRepository },
    { provide: RiotAccountRepository, useClass: PrismaRiotAccountRepository },
  ],
})
export class UsersModule {}
```

### Step 2: Atualizar AppModule

Modificar `apps/api/src/app.module.ts` para importar `UsersModule`:

```typescript
import { Module } from '@nestjs/common';
import { AuthModule } from '@thallesp/nestjs-better-auth';
import { DatabaseModule } from './database/database.module';
import { auth } from './modules/auth/auth';
import { UsersModule } from './modules/users/users.module';

@Module({
  imports: [
    DatabaseModule,
    AuthModule.forRoot({ auth, isGlobal: true }),
    UsersModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
```

### Step 3: Rodar todos os testes

```bash
cd apps/api && pnpm test
```

Esperado: todos os testes passando.

### Step 4: Verificar que o app sobe e as rotas funcionam

```bash
cd apps/api && pnpm dev
```

Em outro terminal, testar que rotas protegidas retornam 401 sem sessão:

```bash
curl -s http://localhost:3000/users/me | jq .
```

Esperado: `{ "message": "Unauthorized", "statusCode": 401 }` (ou similar do AuthGuard).

### Step 5: Commit final

```bash
git add apps/api/src/modules/users/users.module.ts apps/api/src/app.module.ts
git commit -m "feat: wire users module to app module"
```

---

## Verificação Final

Após todas as tasks:

1. `pnpm test` — todos os testes passando
2. `pnpm dev` — app sobe sem erros
3. `GET /users/me` sem token → `401 Unauthorized`
4. `GET /api/auth/session` → `{ session: null }` (rota pública do Better Auth)
5. Schema no banco: tabelas `user`, `session`, `account`, `verification`, `riot_account` criadas
