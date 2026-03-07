# Racing of Legends — Frontend (`apps/web`)

Arquitetura definitiva do frontend. Este documento serve como **contrato arquitetural** — qualquer decisão de estrutura, padrão ou convenção que não esteja documentada aqui deve ser discutida antes de implementada.

---

## Stack

| Tecnologia      | Versão | Papel                                 |
| --------------- | ------ | ------------------------------------- |
| Next.js         | 16     | Framework (App Router, RSC, SSR)      |
| React           | 19     | UI runtime                            |
| TypeScript      | 5      | Type safety                           |
| Tailwind CSS    | 4      | Estilização (CSS-first config, OKLCH) |
| shadcn/ui       | latest | Biblioteca de componentes (new-york)  |
| TanStack Query  | 5      | Server state (cache, sync, mutations) |
| Zustand         | 5      | UI state (sidebar, modals)            |
| React Hook Form | 7      | Formulários                           |
| Zod             | 4      | Validação de schemas                  |
| Better Auth     | 1.5    | Auth client (OAuth Google + Discord)  |

---

## Princípios Arquiteturais

### 1. Server Components por padrão

Toda `page.tsx` começa como Server Component — sem `'use client'`. Apenas componentes **folha** interativos (formulários, dropdowns, botões com estado, gráficos em tempo real) são Client Components.

```
SC (page.tsx)
 └── SC (layout, cards, grids)
      └── CC (formulário, botão de ação, dropdown)  ← "use client" aqui
```

Isso evita waterfalls de Client Components e maximiza SSR.

### 2. Route Groups para separação de layout

```
app/
  (auth)/   ← páginas públicas — layout mínimo, centralizado
  (app)/    ← páginas protegidas — dashboard shell (sidebar + header)
```

Layouts diferentes sem afetar a URL. Nenhum redirect manual no layout.

### 3. Middleware para proteção de rotas

`src/proxy.ts` intercepta todas as rotas do grupo `(app)` e verifica a sessão via Better Auth. Sem sessão válida → redireciona para `/login`. O arquivo proxy.ts é o antigo middleware.ts, alterado no Next.js 16.

### 4. Separação: `services/` → `queries/`

```
lib/api.ts      → fetch client base (URL, credentials, error handling)
services/       → funções puras async (sem hooks React, testáveis isoladamente)
queries/        → hooks TanStack Query que consomem services
```

**Server Components** chamam `services/` diretamente.
**Client Components** usam hooks de `queries/`.

### 5. Zustand apenas para UI state

Zustand **não gerencia server state** (isso é responsabilidade do TanStack Query). Apenas:

- Sidebar aberta/fechada
- Modals e Sheets globais (confirmation dialogs, invite sheet)
- Estado de seleção de UI que não faz sentido na URL

### 6. Query Keys centralizados como factories

Cada `queries/*.queries.ts` exporta um objeto `queryKeys` typed com `as const`:

```typescript
export const championshipKeys = {
  all: ['championships'] as const,
  list: (filters: ChampionshipFilters) =>
    [...championshipKeys.all, 'list', filters] as const,
  detail: (id: string) => [...championshipKeys.all, 'detail', id] as const,
  members: (id: string) => [...championshipKeys.detail(id), 'members'] as const,
  scores: (id: string, memberId: string) =>
    [...championshipKeys.members(id), memberId, 'scores'] as const
};
```

Isso permite invalidações granulares no `onSuccess` das mutations — ex: invalidar só os membros de um campeonato sem revalidar a lista de campeonatos.

### 7. Tipos espelham DTOs da API

`src/types/` exporta interfaces TypeScript que espelham **exatamente** os DTOs retornados pela API. Nenhum tipo é inferido diretamente do schema do Prisma — a API é a fronteira de tipos.

---

## Estrutura de Pastas

```
apps/web/src/
│
├── app/                                    # Next.js App Router
│   ├── (auth)/                             # Route group — páginas públicas
│   │   ├── login/
│   │   │   └── page.tsx                    # SC — login com OAuth
│   │   └── layout.tsx                      # Layout centralizado, sem sidebar
│   │
│   ├── (app)/                              # Route group — protegido por middleware
│   │   ├── layout.tsx                      # Dashboard shell (sidebar, header, QueryProvider)
│   │   ├── page.tsx                        # SC — redirect para /championships
│   │   ├── profile/
│   │   │   ├── page.tsx                    # SC — perfil + conta Riot
│   │   │   └── _components/
│   │   │       ├── profile-form.tsx        # CC — editar nome/avatar
│   │   │       └── riot-account-section.tsx# CC — vincular/verificar conta Riot
│   │   ├── friends/
│   │   │   ├── page.tsx                    # SC — lista de amigos
│   │   │   └── _components/
│   │   │       ├── friends-list.tsx        # CC — amigos com paginação
│   │   │       ├── friend-requests.tsx     # CC — pedidos pendentes
│   │   │       └── add-friend-form.tsx     # CC — buscar e adicionar amigo
│   │   └── championships/
│   │       ├── page.tsx                    # SC — meus campeonatos
│   │       ├── new/
│   │       │   └── page.tsx                # CC — formulário de criação
│   │       ├── _components/
│   │       │   └── championships-list.tsx  # CC — lista com filtros
│   │       └── [id]/
│   │           ├── page.tsx                # SC — leaderboard + info
│   │           ├── settings/
│   │           │   └── page.tsx            # CC — editar campeonato (owner)
│   │           └── _components/
│   │               ├── leaderboard-table.tsx   # CC — ranking de membros
│   │               ├── member-card.tsx         # CC — card individual
│   │               ├── invite-member-sheet.tsx # CC — convidar amigo
│   │               └── score-history-dialog.tsx# CC — histórico de scores
│   │
│   ├── globals.css                         # Tailwind v4 + OKLCH tokens
│   └── layout.tsx                          # Root layout (fonts, metadata, providers)
│
├── components/                             # Componentes reutilizáveis globais
│   ├── ui/                                 # shadcn/ui — gerado pelo CLI (não editar manualmente)
│   ├── layout/                             # Estrutura do dashboard
│   │   ├── sidebar.tsx
│   │   ├── header.tsx
│   │   └── mobile-nav.tsx
│   └── shared/                             # Componentes transversais de domínio
│       ├── ranked-badge.tsx                # Emblema de tier ranked (usa assets/)
│       ├── user-avatar.tsx                 # Avatar com fallback de iniciais
│       ├── paginated-list.tsx              # Wrapper genérico de paginação
│       ├── score-breakdown-card.tsx        # kills / deaths / assists / cs / win
│       └── empty-state.tsx                # Tela vazia com ação primária
│
├── hooks/                                  # Custom React hooks
│   ├── use-session.ts                      # Wrapper typed do authClient.useSession()
│   ├── use-pagination.ts                   # Estado de page/limit + handlers
│   └── use-debounce.ts
│
├── lib/                                    # Configurações e utilities
│   ├── api.ts                              # Fetch client (base URL, credentials, errors)
│   ├── auth-client.ts                      # Better Auth client (já existe)
│   ├── query-client.ts                     # TanStack QueryClient singleton
│   ├── utils.ts                            # cn() (já existe)
│   └── validations/                        # Zod schemas para formulários
│       ├── championship.schema.ts
│       ├── friendship.schema.ts
│       └── profile.schema.ts
│
├── providers/                              # React providers globais
│   ├── query-provider.tsx                  # QueryClientProvider (CC)
│   ├── theme-provider.tsx                  # dark/light mode
│   └── index.tsx                           # Composição de todos os providers
│
├── services/                               # Funções puras de acesso à API (sem hooks)
│   ├── user.service.ts
│   ├── riot-account.service.ts
│   ├── friendship.service.ts
│   ├── championship.service.ts
│   └── championship-member.service.ts
│
├── queries/                                # TanStack Query hooks (wrapping services)
│   ├── user.queries.ts
│   ├── riot-account.queries.ts
│   ├── friendship.queries.ts
│   ├── championship.queries.ts
│   └── championship-member.queries.ts
│
├── stores/                                 # Zustand stores (UI state apenas)
│   ├── ui.store.ts                         # sidebar, sheets, modals abertos
│   └── championship.store.ts               # filtros de UI do campeonato selecionado
│
├── types/                                  # TypeScript types (espelham DTOs da API)
│   ├── api.types.ts                        # PaginatedResponse<T>, ApiError
│   ├── user.types.ts                       # User, UserSession
│   ├── riot-account.types.ts               # RiotAccount
│   ├── friendship.types.ts                 # Friendship, FriendshipStatus
│   └── championship.types.ts               # Championship, Member, Score, Breakdown
│
├── assets/                                 # Imagens estáticas (já existem)
│   ├── ranked-emblems/                     # Ferro, Bronze, Prata, ..., Challanger
│   └── ranked-positions/                   # Top, Jungle, Mid, Bot, Support
│
└── proxy.ts                                # Proteção de rotas — verifica sessão Better Auth
```

> **Convenção `_components/`:** o underscore no prefixo sinaliza que o componente é **co-localizado** com a rota, não reutilizável globalmente. Qualquer componente usado em 2+ rotas distintas sobe para `components/shared/`.

---

## Camada de API

### `lib/api.ts` — cliente base

```typescript
const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api';

class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    credentials: 'include', // envia cookie de sessão automaticamente
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    ...init
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new ApiError(res.status, error.message ?? 'Erro desconhecido');
  }
  return res.json() as Promise<T>;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  patch: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' })
};

export { ApiError };
```

### `services/championship.service.ts` — funções puras

```typescript
import { api } from '@/lib/api';
import type {
  Championship,
  PaginatedResponse,
  CreateChampionshipData
} from '@/types';

function toQueryString(params?: Record<string, unknown>): string {
  if (!params) return '';
  const qs = new URLSearchParams(
    Object.entries(params)
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => [k, String(v)])
  ).toString();
  return qs ? `?${qs}` : '';
}

export const championshipService = {
  list: (params?: { status?: string; page?: number; limit?: number }) =>
    api.get<PaginatedResponse<Championship>>(
      '/championships' + toQueryString(params)
    ),

  getById: (id: string) => api.get<Championship>(`/championships/${id}`),

  create: (data: CreateChampionshipData) =>
    api.post<Championship>('/championships', data),

  update: (id: string, data: Partial<CreateChampionshipData>) =>
    api.patch<Championship>(`/championships/${id}`, data),

  activate: (id: string) =>
    api.post<Championship>(`/championships/${id}/activate`, {}),

  finish: (id: string) =>
    api.post<Championship>(`/championships/${id}/finish`, {}),

  delete: (id: string) => api.delete<void>(`/championships/${id}`)
};
```

### `queries/championship.queries.ts` — hooks TanStack Query

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { championshipService } from '@/services/championship.service';
import type { CreateChampionshipData } from '@/types';

export const championshipKeys = {
  all: ['championships'] as const,
  list: (filters: object) =>
    [...championshipKeys.all, 'list', filters] as const,
  detail: (id: string) => [...championshipKeys.all, 'detail', id] as const,
  members: (id: string) => [...championshipKeys.detail(id), 'members'] as const
};

export function useChampionships(params?: {
  status?: string;
  page?: number;
  limit?: number;
}) {
  return useQuery({
    queryKey: championshipKeys.list(params ?? {}),
    queryFn: () => championshipService.list(params)
  });
}

export function useChampionship(id: string) {
  return useQuery({
    queryKey: championshipKeys.detail(id),
    queryFn: () => championshipService.getById(id)
  });
}

export function useCreateChampionship() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateChampionshipData) =>
      championshipService.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: championshipKeys.all })
  });
}
```

---

## Autenticação

### Client (hooks)

```typescript
// hooks/use-session.ts
import { authClient } from '@/lib/auth-client';

export function useSession() {
  return authClient.useSession(); // { data: session, isPending, error }
}
```

### Proteção de rotas (middleware)

```
src/proxy.ts
 ├── verifica cookie de sessão via Better Auth
 ├── rota (app)/* sem sessão → redirect /login
 └── rota (auth)/* com sessão → redirect /championships
```

O middleware usa a API de verificação do Better Auth client no lado do servidor para checar a validade do cookie antes de renderizar qualquer route group `(app)`.

---

## RSC vs Client Component — Regra de Decisão

| Cenário                                  | Componente                                 |
| ---------------------------------------- | ------------------------------------------ |
| Busca de dados inicial da página         | **Server Component** + `services/` direto  |
| Dados que mudam com interação do usuário | `useQuery` em **Client Component**         |
| Mutations (criar, editar, deletar)       | `useMutation` em **Client Component**      |
| Formulários com validação                | `'use client'` + `react-hook-form` + `zod` |
| Dados de sessão do usuário logado        | `useSession()` em **Client Component**     |
| Estado de UI (sidebar, modals)           | Zustand store em **Client Component**      |
| Filtros e paginação na URL               | `useSearchParams` em **Client Component**  |
| Dados estáticos (textos, labels)         | **Server Component**                       |
| Gráficos e visualizações interativas     | **Client Component**                       |

---

## Fluxo de Dados

```mermaid
flowchart TD
    subgraph Server["Servidor (SSR)"]
        SC[Server Component<br/>page.tsx]
        SVC[services/*.service.ts]
        SC -- chama direto --> SVC
    end

    subgraph Client["Cliente (browser)"]
        CC[Client Component<br/>'use client']
        QRY[queries/*.queries.ts<br/>useQuery / useMutation]
        SVC2[services/*.service.ts]
        STORE[stores/*.store.ts<br/>Zustand]
        CC --> QRY
        QRY --> SVC2
        CC --> STORE
    end

    SVC -- fetch --> API[(API REST<br/>:3000)]
    SVC2 -- fetch --> API
```

---

## Páginas e Rotas

| Rota                           | Tipo    | Proteção            | Descrição                           |
| ------------------------------ | ------- | ------------------- | ----------------------------------- |
| `/login`                       | SC + CC | pública             | Login OAuth Google/Discord          |
| `/`                            | SC      | autenticado         | Redirect para `/championships`      |
| `/profile`                     | SC + CC | autenticado         | Perfil + conta Riot + verificação   |
| `/friends`                     | SC + CC | autenticado         | Lista de amigos + pedidos pendentes |
| `/championships`               | SC + CC | autenticado         | Meus campeonatos paginados          |
| `/championships/new`           | CC      | autenticado         | Criar campeonato                    |
| `/championships/[id]`          | SC + CC | autenticado         | Leaderboard + membros               |
| `/championships/[id]/settings` | CC      | autenticado + owner | Editar campeonato                   |

---

## Zustand — Escopo do UI Store

```typescript
// stores/ui.store.ts
interface UIState {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;

  inviteSheetOpen: boolean;
  inviteSheetChampionshipId: string | null;
  openInviteSheet: (championshipId: string) => void;
  closeInviteSheet: () => void;

  scoreHistoryDialog: { open: boolean; memberId: string | null };
  openScoreHistory: (memberId: string) => void;
  closeScoreHistory: () => void;
}
```

**Regra:** se o estado pode ser derivado do server state (TanStack Query) ou da URL (`useSearchParams`), **não colocar no Zustand**.

---

## Convenções de Nomenclatura

| Padrão                     | Exemplo                                                 |
| -------------------------- | ------------------------------------------------------- |
| Arquivos de componente     | `leaderboard-table.tsx`                                 |
| Arquivos de hook           | `use-pagination.ts`                                     |
| Arquivos de service        | `championship.service.ts`                               |
| Arquivos de queries        | `championship.queries.ts`                               |
| Arquivos de store          | `ui.store.ts`                                           |
| Schemas Zod                | `championship.schema.ts`                                |
| Tipos/interfaces           | `PascalCase` — `Championship`, `PaginatedResponse<T>`   |
| Constantes                 | `UPPER_SNAKE_CASE`                                      |
| Query keys                 | `camelCase` objects com `as const` — `championshipKeys` |
| Componentes co-localizados | `_components/` (prefixo underscore)                     |

---

## shadcn/ui — Uso e Extensão

- Componentes em `components/ui/` são **gerados pelo CLI** — nunca editar manualmente
- Para adicionar componente: `pnpm dlx shadcn@latest add <component> --cwd apps/web`
- Customizações visuais: usar Tailwind tokens + `cn()` nas props `className`
- Componentes de domínio em `components/shared/` **usam** os componentes de `ui/` e adicionam lógica de negócio

---

## Tailwind v4

- Configuração CSS-first em `globals.css` — sem `tailwind.config.ts`
- Cores em OKLCH via `@theme inline`
- Dark mode via `@custom-variant dark`
- Variáveis de design referenciadas via `var(--color-*)` no CSS

---

## QueryClient — Configuração

```typescript
// lib/query-client.ts
import { QueryClient } from '@tanstack/react-query';

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000, // 1 minuto — evita refetch desnecessário
        retry: 1,
        refetchOnWindowFocus: false
      }
    }
  });
}
```

O `QueryClientProvider` é montado no layout do grupo `(app)/` para garantir que apenas rotas autenticadas compartilham o cache.

---

## Checklist de Conformidade

Antes de criar um novo componente ou arquivo, verificar:

- [ ] Este componente precisa de interatividade? Se não → Server Component
- [ ] Este estado é server state? Se sim → TanStack Query, não Zustand
- [ ] Este componente é usado em 2+ rotas? Se não → `_components/` co-localizado
- [ ] Este tipo está espelhando o DTO da API? Se não → criar em `types/`
- [ ] Esta query key usa factory function com `as const`?
- [ ] Este serviço é uma função pura (sem hooks)? Se tem hooks → mover para `queries/`
