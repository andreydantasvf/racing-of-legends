# Guia de Implementacao — Racing of Legends (Frontend)

Este documento substituiu o plano de design para Figma. Agora e um **guia de implementacao de codigo** — detalhando telas faltantes, componentes, tipos, servicos e queries.

## O que ja existe (nao recriar)

- `/login` — pagina OAuth com glassmorphism
- `/championships` — lista de campeonatos com cards
- Shell: Sidebar, Header, RiotVerificationModal
- Componentes: `empty-state`, `riot-verification-modal`
- shadcn/ui: avatar, badge, button, dialog, dropdown-menu, input, label, select
- Servicos: `championship.service.ts` (parcial), `riot-account.service.ts`
- Queries: `championship.queries.ts` (parcial), `riot-account.queries.ts` (parcial)
- Tipos: `api.types.ts`, `user.types.ts`, `riot-account.types.ts`, `championship.types.ts`

---

## Secao 1 — Correcoes de tipos existentes

### `src/types/championship.types.ts` — CORRIGIR GameMode

GameMode atual esta **errado**:
```ts
// ERRADO (atual)
type GameMode = 'RANKED_SOLO_DUO' | 'RANKED_FLEX' | 'NORMAL' | 'ARAM'

// CORRETO (espelha a API)
type GameMode = 'RANKED_SOLO_5x5' | 'RANKED_FLEX_5x5'
```

Adicionar novos tipos:

```ts
export type MemberRole = 'OWNER' | 'MEMBER'
export type InviteStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED'

export interface ChampionshipMember {
  id: string
  userId: string
  championshipId: string
  role: MemberRole
  inviteStatus: InviteStatus
  totalPoints: number
  user: {
    id: string
    name: string
    image: string | null
    riotAccount: {
      gameName: string
      tagLine: string
      profileIconId: number
      summonerLevel: number
    } | null
  }
}

export interface ScoreBreakdown {
  killPoints: number
  deathPoints: number
  assistPoints: number
  winPoints: number
  csPerMinPoints: number
  total: number
}

export interface ScoreEntry {
  id: string
  memberId: string
  matchId: string
  champion: string
  win: boolean
  kills: number
  deaths: number
  assists: number
  csPerMin: number
  durationMinutes: number
  breakdown: ScoreBreakdown
  createdAt: string
}

export interface UpdateChampionshipData {
  name?: string
  startDate?: string
  endDate?: string
  killPoints?: number
  deathPoints?: number
  assistPoints?: number
  winPoints?: number
  csPerMinPoints?: number
}
```

Campos de scoring weights que devem estar em `Championship`:
```ts
// Adicionar ao tipo Championship existente se nao tiver:
killPoints: number
deathPoints: number
assistPoints: number
winPoints: number
csPerMinPoints: number
```

### `src/types/friendship.types.ts` — CRIAR

```ts
export type FriendshipStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED'

export interface FriendUser {
  id: string
  name: string
  image: string | null
}

export interface Friendship {
  id: string
  status: FriendshipStatus
  requester: FriendUser
  addressee: FriendUser
  createdAt: string
}

export interface CreateFriendshipData {
  addresseeId: string
}
```

---

## Secao 2 — Servicos a criar/atualizar

### `championship.service.ts` — ADICIONAR

```ts
// Membros
listMembers(id: string, params?: { page?: number; limit?: number }): Promise<PaginatedResponse<ChampionshipMember>>
  // GET /championships/:id/members

inviteMember(id: string, userId: string): Promise<ChampionshipMember>
  // POST /championships/:id/members  body: { userId }

acceptInvite(championshipId: string, memberId: string): Promise<ChampionshipMember>
  // PATCH /championships/:id/members/:memberId/accept

declineInvite(championshipId: string, memberId: string): Promise<ChampionshipMember>
  // PATCH /championships/:id/members/:memberId/decline

removeMember(id: string, memberId: string): Promise<void>
  // DELETE /championships/:id/members/:memberId

getMemberScores(id: string, memberId: string, params?: { page?: number; limit?: number }): Promise<PaginatedResponse<ScoreEntry>>
  // GET /championships/:id/members/:memberId/scores
```

### `friendship.service.ts` — CRIAR

```ts
// src/services/friendship.service.ts
import type { Friendship, CreateFriendshipData } from '@/types/friendship.types'
import { api } from '@/lib/api'

export const friendshipService = {
  list: (): Promise<Friendship[]> => api.get('/friendships'),
  pending: (): Promise<Friendship[]> => api.get('/friendships/pending'),
  sent: (): Promise<Friendship[]> => api.get('/friendships/sent'),
  create: (data: CreateFriendshipData): Promise<Friendship> => api.post('/friendships', data),
  accept: (id: string): Promise<Friendship> => api.patch(`/friendships/${id}/accept`),
  reject: (id: string): Promise<Friendship> => api.patch(`/friendships/${id}/reject`),
  delete: (id: string): Promise<void> => api.delete(`/friendships/${id}`),
}
```

### `user.service.ts` — CRIAR

```ts
// src/services/user.service.ts
import type { User } from '@/types/user.types'
import { api } from '@/lib/api'

export interface UpdateUserData {
  name?: string
  image?: string
}

export const userService = {
  getMe: (): Promise<User> => api.get('/users/me'),
  getById: (id: string): Promise<User> => api.get(`/users/${id}`),
  updateMe: (data: UpdateUserData): Promise<User> => api.patch('/users/me', data),
  deleteMe: (): Promise<void> => api.delete('/users/me'),
}
```

### `riot-account.service.ts` — ADICIONAR

```ts
updateMe(data: { gameName: string; tagLine: string }): Promise<RiotAccount>
  // PATCH /riot-accounts/me
```

---

## Secao 3 — Queries a criar/atualizar

### `championship.queries.ts` — ADICIONAR

```ts
// Query key factory — adicionar:
memberScores: (championshipId: string, memberId: string) =>
  [...championshipKeys.all, championshipId, 'members', memberId, 'scores'] as const

// Hooks a adicionar:
useUpdateChampionship(id: string)     // useMutation → PATCH /championships/:id
useActivateChampionship()             // useMutation → PATCH /championships/:id/activate
useFinishChampionship()               // useMutation → PATCH /championships/:id/finish
useChampionshipMembers(id: string, params?: { page?: number; limit?: number })  // useQuery
useInviteMember(championshipId: string)   // useMutation
useRemoveMember(championshipId: string)   // useMutation
useMemberScores(championshipId: string, memberId: string, params?: { page?: number; limit?: number })  // useQuery
```

### `friendship.queries.ts` — CRIAR

```ts
// src/queries/friendship.queries.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { friendshipService } from '@/services/friendship.service'
import type { CreateFriendshipData } from '@/types/friendship.types'

export const friendshipKeys = {
  all: ['friendships'] as const,
  accepted: () => [...friendshipKeys.all, 'accepted'] as const,
  pending: () => [...friendshipKeys.all, 'pending'] as const,
  sent: () => [...friendshipKeys.all, 'sent'] as const,
}

export const useFriendships = () =>
  useQuery({ queryKey: friendshipKeys.accepted(), queryFn: friendshipService.list })

export const usePendingFriendships = () =>
  useQuery({ queryKey: friendshipKeys.pending(), queryFn: friendshipService.pending })

export const useSentFriendships = () =>
  useQuery({ queryKey: friendshipKeys.sent(), queryFn: friendshipService.sent })

export const useCreateFriendship = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateFriendshipData) => friendshipService.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: friendshipKeys.all }),
  })
}

export const useAcceptFriendship = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => friendshipService.accept(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: friendshipKeys.all }),
  })
}

export const useRejectFriendship = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => friendshipService.reject(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: friendshipKeys.all }),
  })
}

export const useDeleteFriendship = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => friendshipService.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: friendshipKeys.all }),
  })
}
```

### `user.queries.ts` — CRIAR

```ts
// src/queries/user.queries.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { userService } from '@/services/user.service'
import type { UpdateUserData } from '@/services/user.service'

export const userKeys = {
  all: ['users'] as const,
  me: () => [...userKeys.all, 'me'] as const,
  byId: (id: string) => [...userKeys.all, id] as const,
}

export const useCurrentUser = () =>
  useQuery({ queryKey: userKeys.me(), queryFn: userService.getMe })

export const useUser = (id: string) =>
  useQuery({ queryKey: userKeys.byId(id), queryFn: () => userService.getById(id) })

export const useUpdateCurrentUser = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: UpdateUserData) => userService.updateMe(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: userKeys.me() }),
  })
}
```

### `riot-account.queries.ts` — ADICIONAR

```ts
// Adicionar aos hooks existentes:
useRefreshRiotAccount()   // useMutation → POST /riot-accounts/me/refresh
useUnlinkRiotAccount()    // useMutation → DELETE /riot-accounts/me
useUpdateRiotAccount()    // useMutation → PATCH /riot-accounts/me
```

---

## Secao 4 — Schemas Zod

### `src/lib/validations/championship.schema.ts`

```ts
import { z } from 'zod'

export const createChampionshipSchema = z.object({
  name: z.string().min(1, 'Nome obrigatorio').max(100, 'Maximo 100 caracteres'),
  gameMode: z.enum(['RANKED_SOLO_5x5', 'RANKED_FLEX_5x5']),
  startDate: z.string().min(1, 'Data de inicio obrigatoria'),
  endDate: z.string().min(1, 'Data de fim obrigatoria'),
  killPoints: z.number().min(-10).max(10),
  deathPoints: z.number().min(-10).max(10),
  assistPoints: z.number().min(-10).max(10),
  winPoints: z.number().min(0).max(20),
  csPerMinPoints: z.number().min(0).max(5),
}).refine(
  (data) => new Date(data.endDate) > new Date(data.startDate),
  { message: 'Data de fim deve ser apos a data de inicio', path: ['endDate'] }
)

export const updateChampionshipSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  killPoints: z.number().min(-10).max(10).optional(),
  deathPoints: z.number().min(-10).max(10).optional(),
  assistPoints: z.number().min(-10).max(10).optional(),
  winPoints: z.number().min(0).max(20).optional(),
  csPerMinPoints: z.number().min(0).max(5).optional(),
})

export type CreateChampionshipInput = z.infer<typeof createChampionshipSchema>
export type UpdateChampionshipInput = z.infer<typeof updateChampionshipSchema>
```

### `src/lib/validations/friendship.schema.ts`

```ts
import { z } from 'zod'

export const addFriendSchema = z.object({
  addresseeId: z.string().uuid('ID de usuario invalido'),
})

export type AddFriendInput = z.infer<typeof addFriendSchema>
```

### `src/lib/validations/profile.schema.ts`

```ts
import { z } from 'zod'

export const updateProfileSchema = z.object({
  name: z.string().min(2, 'Minimo 2 caracteres').max(100, 'Maximo 100 caracteres'),
  image: z.string().url('URL invalida').optional().or(z.literal('')),
})

export const updateRiotAccountSchema = z.object({
  gameName: z.string().min(1, 'Nome de invocador obrigatorio'),
  tagLine: z.string().min(1, 'Tag obrigatoria'),
})

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>
export type UpdateRiotAccountInput = z.infer<typeof updateRiotAccountSchema>
```

---

## Secao 5 — shadcn/ui a instalar

```bash
pnpm dlx shadcn@latest add sheet separator skeleton sonner alert-dialog tabs scroll-area tooltip --cwd apps/web
```

Uso de cada componente:

| Componente    | Onde usar                                                              |
| ------------- | ---------------------------------------------------------------------- |
| `sheet`       | `InviteMemberSheet` — painel lateral direito para convidar membros     |
| `separator`   | Divisores na pagina de perfil entre secoes                             |
| `skeleton`    | Estados de carregamento em listas e cards                              |
| `sonner`      | Toasts de sucesso/erro para todas as mutations                         |
| `alert-dialog`| Confirmacoes destrutivas (deletar campeonato, sair, desvincular conta) |
| `tabs`        | Pagina de amigos — abas Amigos / Solicitacoes / Enviados               |
| `scroll-area` | Listas longas no `InviteMemberSheet` e `ScoreHistoryDialog`            |
| `tooltip`     | Breakdown de pontos no `MemberCard`                                    |

---

## Secao 6 — Componentes compartilhados a criar

### `src/components/shared/user-avatar.tsx`

```tsx
// Props
interface UserAvatarProps {
  user: { name: string; image: string | null }
  riotAccount?: { profileIconId: number } | null
  size?: 'sm' | 'md' | 'lg'
}

// Logica:
// 1. Se riotAccount?.profileIconId → usar DDragon URL
// 2. Else se user.image → usar user.image
// 3. Else → iniciais com gradiente hextech

// DDragon URL:
// https://ddragon.leagueoflegends.com/cdn/15.1.1/img/profileicon/{id}.png

// Fallback gradiente:
// style={{ background: 'linear-gradient(135deg, oklch(0.35 0.15 250), oklch(0.28 0.12 270))' }}

// Tamanhos:
// sm: w-8 h-8 text-xs
// md: w-10 h-10 text-sm (padrao)
// lg: w-16 h-16 text-xl

// Usar <img> nativo (nao next/image) para URLs do DDragon
```

### `src/components/shared/status-badge.tsx`

Extrair de `championships-list.tsx` onde ja existe inline. Props: `status: 'DRAFT' | 'ACTIVE' | 'FINISHED'`

- `DRAFT`: cinza — `bg-muted text-muted-foreground`
- `ACTIVE`: verde pulsante — `bg-win/15 text-win border border-win/30` + dot com `animate-pulse`
- `FINISHED`: dourado — `bg-hextech-gold/15 text-hextech-gold border border-hextech-gold/30`

### `src/components/shared/number-stepper.tsx`

```tsx
// Props
interface NumberStepperProps {
  value: number
  onChange: (value: number) => void
  min: number
  max: number
  step?: number  // default: 1
}

// Layout: [−] [input numerico] [+] em container com borda unica arredondada
// Container: flex items-center border border-arena-border rounded-lg overflow-hidden
// Botoes: px-3 py-2 bg-arena-surface hover:bg-arena-surface-hover
// Input: text-center w-16 bg-transparent font-mono text-sm
// Clampar valor no min/max ao digitar diretamente
```

### `src/components/shared/member-card.tsx`

```tsx
// Props
interface MemberCardProps {
  member: ChampionshipMember
  rank: number
  isOwner: boolean         // current user e dono do campeonato
  isCurrentUser: boolean   // este membro e o usuario atual
  championshipId: string
  championshipStatus: 'DRAFT' | 'ACTIVE' | 'FINISHED'
  onRemove: (memberId: string) => void
  onViewScores: (memberId: string) => void
  onLeave: (memberId: string) => void
}

// Visual do rank:
// #1: text-hextech-gold font-bold font-heading + border-l-4 border-hextech-gold
// #2: text-slate-300 + border-l-4 border-slate-400
// #3: text-amber-600 + border-l-4 border-amber-700
// Resto: text-muted-foreground + border-l-4 border-arena-border

// Layout interno:
// flex items-center gap-4 p-4 bg-arena-surface rounded-xl border
//   [rank number w-8 text-center]
//   [UserAvatar com riotAccount]
//   [flex-1]
//     [nome do usuario + gameName#tagLine muted text-sm]
//     [badge de inviteStatus se PENDING ou DECLINED]
//   [pontos: font-mono font-bold text-lg text-hextech-gold]
//   [DropdownMenu ...]

// Menu de acoes:
// - "Ver partidas" (sempre) → onViewScores
// - "Remover membro" (isOwner && !isCurrentUser) → onRemove com AlertDialog
// - "Sair do campeonato" (isCurrentUser && !isOwner) → onLeave com AlertDialog

// Badge inviteStatus:
// PENDING: bg-hextech-gold/15 text-hextech-gold border-hextech-gold/30
// DECLINED: bg-loss/15 text-loss border-loss/30
// ACCEPTED: nao exibir badge
```

### `src/components/shared/invite-member-sheet.tsx`

```tsx
// Conectado ao UIStore — lendo: inviteSheetOpen, inviteSheetChampionshipId
// Acoes do store: closeInviteSheet()

// Dados necessarios:
// useFriendships() — lista de amigos aceitos
// useChampionshipMembers(championshipId) — membros ja no campeonato
// useInviteMember(championshipId) — mutation

// Filtro de amigos elegiveis:
// - friendship.status === 'ACCEPTED'
// - amigo TEM riotAccount vinculado e verificado
// - userId do amigo NAO esta nos membros existentes com inviteStatus !== 'DECLINED'

// Layout do Sheet:
// side="right"  sm:w-[400px]
// Header: "Convidar membro"
// Descricao: "Apenas amigos com conta Riot verificada"
//
// <ScrollArea className="flex-1">
//   Lista de amigos elegiveis — cada item:
//   [UserAvatar] [nome + gameName#tagLine muted] [Botao "Convidar" com loading individual]
// </ScrollArea>
//
// EmptyState se nenhum amigo elegivel:
//   "Nenhum amigo elegivel para convite"
//   "Seus amigos precisam ter conta Riot verificada e nao estar no campeonato"

// Loading individual por item: tracking { [userId]: boolean } com useState
```

### `src/components/shared/score-history-dialog.tsx`

```tsx
// Conectado ao UIStore — lendo: scoreHistoryDialog.open, scoreHistoryDialog.memberId
// Acoes: closeScoreHistory()
// Recebe via prop: championshipId

// Dados:
// useMemberScores(championshipId, memberId, { page, limit: 10 })
// memberId pode ser null quando dialog fechado — habilitar query apenas se ambos definidos

// Layout de cada ScoreEntry:
// [champion icon DDragon 32px] [nome campeao] [V/D badge] ... [pontos totais font-mono]
// Linha 2: K/D/A colorido · cs/min · duracao
// Chips de breakdown: "K: +X" (kills cor) "M: -X" (deaths cor) "A: +X" etc.

// Paginacao:
// flex justify-between items-center mt-4
// [← Anterior] [Pagina X de Y] [Proximo →]

// Cores dos chips:
// kills: text-kills bg-kills/10
// deaths: text-deaths bg-deaths/10
// assists: text-assists bg-assists/10
// win: text-win bg-win/10
// cs: text-cs bg-cs/10

// DDragon icon URL:
// https://ddragon.leagueoflegends.com/cdn/15.1.1/img/champion/{ChampionName}.png
// Usar <img> nativo
```

---

## Secao 7 — Paginas a implementar

---

### 7.1 `/championships/new` — Criar Campeonato

**Arquivo:** `src/app/(app)/championships/new/page.tsx` (SC) + `_components/create-championship-form.tsx` (CC)

**Wireframe:**
```
max-w-2xl mx-auto p-6 md:p-8

← Voltar para Campeonatos  (Link com ArrowLeft icon, text-sm muted)

┌─────────────────────────────────────────────────────┐
│ [barra gradiente azul → dourado, h-1]               │
│                                                     │
│ p-6 md:p-8                                          │
│                                                     │
│  Novo Campeonato   (Cinzel font-bold text-2xl)      │
│  Configure as regras do seu torneio  (muted text-sm)│
│                                                     │
│ ─── Informacoes basicas ─────────────────────────── │
│                                                     │
│ Nome do campeonato *                                │
│ [____________________________________________] /100  │
│                                                     │
│ Modo de jogo                                        │
│ [Solo/Duo]  [Flex]  (toggle buttons — nao Select)   │
│                                                     │
│ Periodo                                             │
│ [data inicio]  —  [data fim]   (inputs type="date") │
│                                                     │
│ ─── Pontuacao ───────────────────────────────────── │
│                                                     │
│ Abates         [−][  3 ][+]  pts/abate              │
│ Mortes         [−][ -1 ][+]  pts/morte              │
│ Assistencias   [−][  1 ][+]  pts/assist             │
│ Vitoria        [−][  5 ][+]  pts/vitoria            │
│ CS por Minuto  [−][ 0.5][+]  pts/cs/min             │
│                                                     │
│ ┌── Pre-visualizacao ──────────────────────────┐    │
│ │ Exemplo: 10K/2M/8A, vitoria, 7 cs/min        │    │
│ │ = XX.X pts  (calculado ao vivo)              │    │
│ └──────────────────────────────────────────────┘    │
│                                                     │
│ [     Criar Campeonato     ]  (full-width button)   │
│                                                     │
│ [Mensagem de erro da API aqui, se houver]           │
└─────────────────────────────────────────────────────┘
```

**Detalhes de implementacao:**

- `useForm({ resolver: zodResolver(createChampionshipSchema), defaultValues: { gameMode: 'RANKED_SOLO_5x5', killPoints: 3, deathPoints: -1, assistPoints: 1, winPoints: 5, csPerMinPoints: 0.5 } })`
- GameMode: dois `<button type="button">` side-by-side
  - Ativo: `bg-hextech-blue/15 border-hextech-blue/40 text-hextech-blue`
  - Inativo: `bg-transparent border-arena-border text-muted-foreground hover:border-arena-border/80`
- Datas: `<input type="date">` nativos; `min` do endDate = valor de startDate
- `NumberStepper` para cada peso de pontuacao
- Preview ao vivo: `useMemo` calculando `10 * killPoints + 2 * deathPoints + 8 * assistPoints + winPoints + 7 * csPerMinPoints`
- Separadores de secao: linha horizontal + label centralizado com `bg-arena-bg` (recortar o fundo)
- Mutation: `useCreateChampionship()`, on success: toast sucesso + `router.push('/championships/' + data.id)`
- Erro da API: exibir acima do botao submit em `bg-destructive/10 border border-destructive/30 rounded-lg p-3 text-sm text-destructive`
- Card container: `rounded-2xl border border-arena-border overflow-hidden` + `box-shadow: 0 0 0 1px oklch(0.65 0.2 250 / 0.08)`

---

### 7.2 `/championships/[id]` — Detalhe / Leaderboard

**Arquivo:** `src/app/(app)/championships/[id]/page.tsx` (SC) + `_components/` (varios CC)

**Server Component (page.tsx):**
```tsx
// 1. getSession() → currentUserId
// 2. championshipService.getById(params.id) — server-side fetch
// 3. Se 404 → notFound()
// 4. Passar championship e currentUserId como props para os Client Components
```

**Wireframe:**
```
max-w-5xl mx-auto p-6 md:p-8 flex flex-col gap-8

← Campeonatos   (breadcrumb)         [Configuracoes — so owner, link para /settings]

┌── HEADER CARD ──────────────────────────────────────────────┐
│ [barra gradiente h-1]                                       │
│                                                             │
│ [StatusBadge]   [X membros]   (flex between, items-start)  │
│                                                             │
│ Nome do Campeonato   (Cinzel font-bold text-2xl md:text-3xl)│
│ Ranked Solo/Duo · 15 jan — 28 fev 2026  (text-sm muted)    │
│                                                             │
│ Score chips (flex flex-wrap gap-2 mt-3):                    │
│ [K:+3] [M:-1] [A:+1] [V:+5] [CS:+0.5]                     │
│ (cada chip: rounded-full px-2.5 py-1 text-xs font-mono)    │
│ (cores: kills/deaths/assists/win/cs tokens)                 │
│                                                             │
│ Action buttons (mt-4, flex gap-3):                          │
│   OWNER + DRAFT:  [Ativar] (blue) [Convidar] (outline)     │
│   OWNER + ACTIVE: [Finalizar] (outline) [Convidar]         │
│   MEMBER + DRAFT: [Convidar] (outline)                      │
│   FINISHED:       (sem botoes)                              │
└─────────────────────────────────────────────────────────────┘

┌── LEADERBOARD ──────────────────────────────────────────────┐
│ Classificacao  (text-lg font-bold font-heading mb-4)        │
│                                                             │
│ [MemberCard rank=1]  ← dourado, border-l-hextech-gold      │
│ [MemberCard rank=2]  ← prata                                │
│ [MemberCard rank=3]  ← bronze                               │
│ [MemberCard rank=4+] ← muted                                │
└─────────────────────────────────────────────────────────────┘

<InviteMemberSheet />           (conectado ao UIStore)
<ScoreHistoryDialog championshipId={id} />  (conectado ao UIStore)
```

**`championship-header.tsx` (CC):**
- Props: `championship: Championship`, `currentUserId: string`
- `isOwner = championship.ownerId === currentUserId`
- Botao "Ativar": envolto em `AlertDialog` — "Ao ativar, partidas comecam a ser contabilizadas. Confirmar?"
- Botao "Finalizar": envolto em `AlertDialog` — "O campeonato sera encerrado permanentemente."
- Botao "Convidar": `openInviteSheet(championship.id)` via UIStore

**`leaderboard.tsx` (CC):**
- Dados: `useChampionshipMembers(championshipId)` + `useRemoveMember`
- Ordenar client-side por `totalPoints` desc (apenas members com `inviteStatus === 'ACCEPTED'`)
- Loading: 5 skeleton cards (h-20 rounded-xl bg-arena-surface animate-pulse)
- Empty state: "Convide amigos para comecar o campeonato"

---

### 7.3 `/championships/[id]/settings` — Configuracoes

**Arquivo:** `src/app/(app)/championships/[id]/settings/page.tsx` (SC) + `_components/championship-settings-form.tsx` (CC)

**Server Component:**
```tsx
// 1. getSession()
// 2. championshipService.getById(params.id)
// 3. Se 404 → notFound()
// 4. Se session.user.id !== championship.ownerId → redirect(`/championships/${id}`)
// 5. Se status !== 'DRAFT' → passar readOnly=true ao form
```

**Wireframe:**
```
max-w-2xl mx-auto p-6 md:p-8

← Voltar para o Campeonato  (link)

┌── EDIT CARD ───────────────────────────────────────────┐
│ [barra gradiente h-1]                                  │
│                                                        │
│ Configuracoes do Campeonato  (text-xl font-bold)       │
│                                                        │
│ [Se status !== DRAFT:]                                 │
│ ┌ bg-amber-950/30 border border-amber-700/30 p-3 ───┐  │
│ │  Campeonato ativo. Apenas visualizacao.            │  │
│ └───────────────────────────────────────────────────┘  │
│                                                        │
│ [Mesmo layout do formulario de criacao]                │
│ [Pre-filled com valores atuais do campeonato]          │
│ [Modo de jogo: texto apenas, sem toggle]               │
│ [Todos os campos disabled se status !== DRAFT]         │
│                                                        │
│ [Salvar alteracoes]  ← disabled se status !== DRAFT    │
└────────────────────────────────────────────────────────┘

┌── DANGER ZONE ─────────────────────────────────────────┐
│ border border-loss/30 bg-loss/5 rounded-2xl p-6        │
│                                                        │
│ Excluir campeonato  (font-bold text-destructive)       │
│ "Esta acao nao pode ser desfeita. Apenas disponivel    │
│  enquanto o campeonato estiver em rascunho."           │
│                                                        │
│ [Excluir campeonato]  (variant="destructive")          │
│ (disabled se status !== DRAFT)                         │
│ Envolto em AlertDialog de confirmacao                  │
└────────────────────────────────────────────────────────┘
```

**Detalhes:**
- Update: `useUpdateChampionship(id)`, on success: `toast.success('Salvo!')`
- Delete: `useDeleteChampionship()`, on success: `router.push('/championships')`
- GameMode: exibir como texto/badge estatico (nao editavel apos criacao)

---

### 7.4 `/friends` — Gerenciar Amizades

**Arquivo:** `src/app/(app)/friends/page.tsx` (SC wrapper exportando titulo) + `_components/friends-panel.tsx` (CC)

**Wireframe:**
```
max-w-3xl mx-auto p-6 md:p-8

Amigos  (h2 text-2xl font-bold Cinzel)
Gerencie suas conexoes  (text-sm muted)

┌── ADICIONAR AMIGO ──────────────────────────────────────┐
│ bg-arena-surface rounded-2xl p-5 border                 │
│                                                         │
│ Adicionar amigo  (text-sm font-semibold uppercase muted)│
│                                                         │
│ [_______________________________]  [Enviar]             │
│ text-xs muted: "Cole o ID do usuario (UUID)"            │
│ text-xs muted: "Para ver seu ID, acesse Perfil"         │
│                                                         │
│ Erro inline: "ID invalido" ou "Usuario nao encontrado"  │
└─────────────────────────────────────────────────────────┘

┌── TABS ─────────────────────────────────────────────────┐
│ [Amigos (N)] [Solicitacoes (N)] [Enviados (N)]          │
│ (shadcn Tabs, N = count derivado dos dados)             │
│                                                         │
│ Aba "Amigos":                                           │
│   Cada item (flex items-center gap-3 py-3):             │
│   [UserAvatar] [nome texto-sm font-medium]  [···]       │
│   Dropdown: "Remover amigo" → AlertDialog               │
│   <Separator /> entre items                             │
│   Empty: "Voce ainda nao tem amigos aqui"               │
│                                                         │
│ Aba "Solicitacoes recebidas":                           │
│   Cada item:                                            │
│   [UserAvatar] [nome]  [Aceitar] [Recusar]              │
│   Loading individual por item (tracking por id)         │
│   Empty: "Nenhuma solicitacao pendente"                  │
│                                                         │
│ Aba "Enviados":                                         │
│   Cada item:                                            │
│   [UserAvatar] [nome]  [Cancelar] (ghost button)        │
│   Empty: "Nenhuma solicitacao enviada"                   │
└─────────────────────────────────────────────────────────┘
```

**Detalhes:**
- Add friend: `useForm` + `addFriendSchema` (uuid validation), `useCreateFriendship()`
- Nao ha busca de usuario — usuario cola o UUID manualmente
- Contar pendentes/enviados para exibir nas tab labels
- Accept/Reject: `useAcceptFriendship()` / `useRejectFriendship()` com loading individual via `useState<Record<string, boolean>>({})`
- Remover: `useDeleteFriendship()` com `AlertDialog`
- Loading: skeleton rows (`flex items-center gap-3 py-3`) enquanto `isLoading`

---

### 7.5 `/profile` — Perfil do Usuario + Conta Riot

**Arquivo:** `src/app/(app)/profile/page.tsx` (SC) + `_components/` (varios CC)

**Server Component (page.tsx):**
```tsx
// getSession() → dados do usuario atual
// Renderizar: ProfileHeader + ProfileForm + RiotAccountSection + DangerZone
// ProfileHeader pode ser SC (dados vem da sessao, sem fetch extra)
```

**Wireframe:**
```
max-w-2xl mx-auto p-6 md:p-8 flex flex-col gap-6

┌── PROFILE HEADER ──────────────────────────────────────┐
│ bg-arena-surface rounded-2xl p-6 border                │
│ flex items-center gap-5                                 │
│                                                         │
│ [UserAvatar size="lg" — w-16 h-16]                     │
│                                                         │
│ [flex-1]                                               │
│   [nome usuario]  (text-xl font-bold)                  │
│   [email]  (text-sm text-muted-foreground)             │
│   [ID: {userId}]  (text-xs font-mono muted) [copy btn] │
│   [Membro desde: {createdAt}]  (text-xs muted)         │
└─────────────────────────────────────────────────────────┘

┌── EDITAR PERFIL ────────────────────────────────────────┐
│ bg-arena-surface rounded-2xl p-6 border                 │
│                                                         │
│ Informacoes do perfil  (label muted uppercase text-xs)  │
│                                                         │
│ Nome *                                                  │
│ [_________________________]  (pre-filled)               │
│                                                         │
│ URL do avatar (opcional)                                │
│ [_________________________]                             │
│                                                         │
│ [Salvar alteracoes]                                     │
└─────────────────────────────────────────────────────────┘

┌── CONTA RIOT ───────────────────────────────────────────┐
│ bg-arena-surface rounded-2xl p-6 border                 │
│                                                         │
│ === SEM CONTA VINCULADA: ===                            │
│ [Shield icon]  "Sem conta Riot vinculada"  (muted)     │
│ "Vincule sua conta para participar de campeonatos"     │
│ [Vincular conta]  → abre RiotVerificationModal         │
│                                                         │
│ === COM CONTA (verified=true): ===                      │
│ flex items-center gap-3                                │
│ [DDragon profile icon 56px] [gameName#tagLine bold]    │
│                             [regiao · nivel muted]     │
│                             [Badge "Verificada"]       │
│                                                         │
│ <Separator className="my-4" />                         │
│                                                         │
│ Atualizar invocador:                                    │
│ Nome  [____________]  Tag  [______]  [Atualizar]        │
│                                                         │
│ [Sincronizar dados]  (outline, icone RefreshCw)         │
│ text-xs muted: "Atualiza nivel e icone do servidor Riot"│
│                                                         │
│ <Separator className="my-4" />                         │
│                                                         │
│ [Desvincular conta]  (ghost, text-destructive)         │
│ Envolto em AlertDialog de confirmacao                  │
│                                                         │
│ === COM CONTA (verified=false): ===                     │
│ [Mesmos dados com badge "Nao verificada" amarelo]       │
│ Banner azul: "Altere seu icone para #{iconId} e"        │
│ "clique em Verificar para confirmar sua conta"          │
│ [Verificar agora]  → POST /riot-accounts/me/verify     │
└─────────────────────────────────────────────────────────┘

┌── DANGER ZONE ─────────────────────────────────────────┐
│ border border-loss/30 bg-loss/5 rounded-2xl p-6        │
│                                                         │
│ Excluir conta  (font-bold text-destructive)             │
│ "Remove permanentemente sua conta e todos os dados"     │
│                                                         │
│ [Excluir minha conta]  (variant="destructive")         │
│ AlertDialog → on confirm: DELETE /users/me             │
│   + signOut() + router.push('/login')                  │
└─────────────────────────────────────────────────────────┘
```

**Detalhes:**
- `ProfileHeader`: SC — dados de `session.user` sem fetch extra
- ID display: `font-mono text-xs` com botao de copia via `navigator.clipboard.writeText`
- `ProfileForm` (CC): `useUpdateCurrentUser()`, pre-preenchido com dados da sessao
- `RiotAccountSection` (CC):
  - `useRiotAccount()` para estado
  - `useUpdateRiotAccount()`, `useRefreshRiotAccount()`, `useUnlinkRiotAccount()`
  - Se sem conta: renderizar botao que abre `RiotVerificationModal` via state local `open`
  - Refresh: `toast.success('Dados atualizados!')` on success
  - Desvincular: AlertDialog + invalidar query da conta Riot

---

## Secao 8 — Design tokens de referencia rapida

```css
/* Tokens disponiveis no CSS global — usar sem redefinir */
--hextech-blue: oklch(0.65 0.2 250)    /* primary, CTAs, bordas ativas */
--hextech-gold: oklch(0.78 0.16 85)    /* rankings, pontos, destaques */
--arena-surface: oklch(0.18 0.02 260)  /* fundo de cards */
--arena-border: oklch(0.30 0.03 260)   /* bordas */
--win: oklch(0.7 0.18 155)             /* vitoria, sucesso */
--loss: oklch(0.6 0.2 25)              /* derrota, erro, delete */
--kills: oklch(0.7 0.15 30)            /* abates */
--deaths: oklch(0.5 0.15 25)           /* mortes */
--assists: oklch(0.7 0.1 200)          /* assistencias */
--cs: oklch(0.75 0.15 85)              /* CS/minuto */
```

**Padroes de glow reutilizaveis (box-shadow inline):**
```
Borda hextech ativa:  0 0 20px oklch(0.65 0.2 250 / 0.15)
Borda gold ativa:     0 0 20px oklch(0.78 0.16 85 / 0.15)
Card shadow:          0 0 0 1px oklch(0.65 0.2 250 / 0.08), 0 24px 64px oklch(0.08 0.02 260 / 0.5)
```

**Barra de gradiente de topo (padrao de cards):**
```css
background: linear-gradient(90deg, var(--hextech-blue-dark), var(--hextech-blue), var(--hextech-gold), var(--hextech-blue))
```

---

## Secao 9 — Checklist de conformidade

Antes de criar qualquer arquivo, verificar:

- [ ] Precisa de interatividade? Se nao → Server Component
- [ ] Estado e server state? → TanStack Query, nao Zustand
- [ ] Usado em 2+ rotas? Se nao → `_components/` co-localizado
- [ ] Tipo espelha o DTO da API? → criar em `types/`
- [ ] Query key usa factory com `as const`?
- [ ] Service e funcao pura (sem hooks)?
- [ ] Formulario usa React Hook Form + Zod?
- [ ] Mutation usa `sonner` toast para feedback?
- [ ] Acao destrutiva usa `AlertDialog`?
- [ ] Imagens da Riot sao tags `<img>` nativas (nao `next/image`)?
