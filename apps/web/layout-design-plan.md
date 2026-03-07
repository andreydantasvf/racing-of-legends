# Plano: Design System + UI Design — Racing of Legends

## Contexto

O backend e a arquitetura frontend (`apps/web/README.md`) estão finalizados. Agora precisamos definir a **identidade visual** e **design system** do app antes de escrever código de UI. O objetivo é criar todos os designs no Figma (via Figma MCP) e depois implementar no código.

O app é um **campeonato de League of Legends entre amigos** — precisa transmitir energia de game, competição, e usar os assets visuais que a Riot disponibiliza (champion splashes, ranked emblems, etc.).

---

## Direção Estética: "Hextech Dark Arena"

**Conceito:** Interface escura e imersiva inspirada no universo Hextech de League of Legends. Combina o azul brilhante Hextech com dourado metálico e backgrounds profundos. O visual remete a uma arena mágica-tecnológica onde campeões competem.

**Tom:** Dark mode predominante, contrastes altos, brilhos sutis (glows), superfícies com profundidade (vidro fosco / glassmorphism leve). Energia competitiva sem ser infantil.

**Referências visuais:**

- Client do League of Legends (tela de campeão, lobby)
- Hextech Crafting UI
- Clash (modo competitivo do LoL)
- Esports broadcast overlays

**Diferencial memorável:** Cards de campeões com splash art ao fundo + glow da cor do tier ranked do jogador. O leaderboard parece um ranking de esports ao vivo.

---

## Paleta de Cores (OKLCH)

### Cores de marca (custom — não fazem parte do shadcn base)

| Token CSS               | Cor             | OKLCH                  | Uso                               |
| ----------------------- | --------------- | ---------------------- | --------------------------------- |
| `--hextech-blue`        | Azul Hextech    | `oklch(0.65 0.2 250)`  | Primary brand, CTAs, links, glows |
| `--hextech-blue-light`  | Azul claro      | `oklch(0.78 0.15 250)` | Hover states, highlights          |
| `--hextech-blue-dark`   | Azul profundo   | `oklch(0.35 0.15 250)` | Backgrounds acentuados            |
| `--hextech-gold`        | Dourado         | `oklch(0.78 0.16 85)`  | Rankings, badges, 1st place       |
| `--hextech-gold-light`  | Dourado claro   | `oklch(0.88 0.12 85)`  | Textos premium, borders           |
| `--hextech-gold-dark`   | Dourado escuro  | `oklch(0.55 0.14 85)`  | Muted gold accents                |
| `--arena-bg`            | Background base | `oklch(0.13 0.02 260)` | Fundo principal (leve tint azul)  |
| `--arena-surface`       | Surface card    | `oklch(0.18 0.02 260)` | Cards, sidebars                   |
| `--arena-surface-hover` | Surface hover   | `oklch(0.22 0.03 260)` | Card hover, active states         |
| `--arena-border`        | Border sutil    | `oklch(0.30 0.03 260)` | Divisores, borders                |

### Cores de tier ranked (para badges e glows)

| Tier        | Cor               | OKLCH                  |
| ----------- | ----------------- | ---------------------- |
| Iron        | Cinza escuro      | `oklch(0.45 0.02 260)` |
| Bronze      | Marrom cobre      | `oklch(0.55 0.1 55)`   |
| Silver      | Prata frio        | `oklch(0.7 0.02 250)`  |
| Gold        | Dourado           | `oklch(0.78 0.16 85)`  |
| Platinum    | Turquesa          | `oklch(0.7 0.12 180)`  |
| Emerald     | Verde esmeralda   | `oklch(0.65 0.18 155)` |
| Diamond     | Azul diamante     | `oklch(0.72 0.15 270)` |
| Master      | Roxo              | `oklch(0.6 0.2 300)`   |
| Grandmaster | Vermelho carmesim | `oklch(0.55 0.22 25)`  |
| Challenger  | Dourado brilhante | `oklch(0.85 0.18 85)`  |

### Cores semânticas (remapeadas para o tema dark gaming)

| Token                | Valor                        | Uso                 |
| -------------------- | ---------------------------- | ------------------- |
| `--background`       | `var(--arena-bg)`            | Fundo geral         |
| `--foreground`       | `oklch(0.93 0 0)`            | Texto principal     |
| `--card`             | `var(--arena-surface)`       | Fundo de cards      |
| `--primary`          | `var(--hextech-blue)`        | CTAs, links, focus  |
| `--secondary`        | `var(--arena-surface-hover)` | Botões secundários  |
| `--accent`           | `var(--hextech-gold)`        | Destaques, rankings |
| `--muted-foreground` | `oklch(0.6 0.02 250)`        | Texto secundário    |
| `--destructive`      | `oklch(0.6 0.22 25)`         | Erros, delete       |
| `--border`           | `var(--arena-border)`        | Borders             |

### Cores de resultado (match scores)

| Token       | Cor                   | Uso                      |
| ----------- | --------------------- | ------------------------ |
| `--win`     | `oklch(0.7 0.18 155)` | Vitória (verde)          |
| `--loss`    | `oklch(0.6 0.2 25)`   | Derrota (vermelho)       |
| `--kills`   | `oklch(0.7 0.15 30)`  | Kills (laranja-vermelho) |
| `--deaths`  | `oklch(0.5 0.15 25)`  | Deaths (vermelho escuro) |
| `--assists` | `oklch(0.7 0.1 200)`  | Assists (ciano)          |
| `--cs`      | `oklch(0.75 0.15 85)` | CS/min (dourado)         |

---

## Tipografia

| Papel         | Fonte                       | Fallback     | Peso    | Uso                                           |
| ------------- | --------------------------- | ------------ | ------- | --------------------------------------------- |
| **Display**   | Beaufort for LoL            | `serif`      | 700     | Títulos grandes, leaderboard nomes, hero text |
| **Headings**  | Spiegel                     | `sans-serif` | 600     | H1-H4, labels de seção, nomes de campeonato   |
| **Body**      | Geist Sans (já configurado) | `sans-serif` | 400/500 | Textos corridos, descrições, forms            |
| **Mono/Data** | Geist Mono (já configurado) | `monospace`  | 400     | Scores, KDA, pontuações, timers               |

> **Nota:** Beaufort for LoL e Spiegel são fontes da Riot. Se não estiverem disponíveis para uso comercial, substituir por:
>
> - Display: **Cinzel** (Google Fonts) — mesma vibe serif heróica
> - Headings: **Exo 2** (Google Fonts) — geométrica, gaming feel

---

## Assets da Riot (Data Dragon CDN)

### URLs base (versão dinâmica via API)

```
Versão atual: buscar de https://ddragon.leagueoflegends.com/api/versions.json

Champion Splash Art:
https://ddragon.leagueoflegends.com/cdn/img/champion/splash/{name}_0.jpg
→ Uso: background de cards de match, hero da página de perfil

Champion Icon (quadrado):
https://ddragon.leagueoflegends.com/cdn/16.5.1/img/champion/{name}.png
→ Uso: ícone no histórico de partidas, tabela de scores

Profile Icon:
https://ddragon.leagueoflegends.com/cdn/16.5.1/img/profileicon/{id}.png
→ Uso: avatar do jogador quando tem conta Riot vinculada
```

### Assets locais (já existem em `src/assets/`)

- `ranked-emblems/Rank={Tier}.png` — 10 emblemas (Iron → Challenger)
- `ranked-emblems/wings/{Tier}.png` — 10 asas decorativas
- `ranked-emblems/tier-wings/{Tier}.png` — 7 tier-wings
- `ranked-positions/Position_{Tier}-{Role}.png` — 45 combinações tier×role

### Onde usar cada asset

| Asset                | Componente                                          | Contexto                                |
| -------------------- | --------------------------------------------------- | --------------------------------------- |
| Champion splash      | `member-card.tsx`, score history                    | Background do card com overlay gradient |
| Champion icon        | `leaderboard-table.tsx`, `score-history-dialog.tsx` | Coluna "Campeão" na tabela              |
| Ranked emblem        | `ranked-badge.tsx`                                  | Badge no perfil, card de membro         |
| Ranked wings         | `ranked-badge.tsx`                                  | Decoração ao redor do emblem            |
| Ranked position icon | `member-card.tsx`                                   | Ícone de lane/role do jogador           |
| Profile icon         | `user-avatar.tsx`                                   | Avatar com fallback                     |

---

## Componentes de Design System

### 1. Layout Shell (Dashboard)

```
┌──────────────────────────────────────────────────────┐
│ ┌────────┐                                    ┌────┐ │
│ │SIDEBAR │  HEADER (breadcrumb + user menu)   │user│ │
│ │        │────────────────────────────────────│icon│ │
│ │ Logo   │                                    └────┘ │
│ │        │ ┌──────────────────────────────────────┐  │
│ │ Nav:   │ │                                      │  │
│ │ - Champ│ │  MAIN CONTENT AREA                   │  │
│ │ - Amig │ │                                      │  │
│ │ - Perfl│ │  (cada page.tsx renderiza aqui)       │  │
│ │        │ │                                      │  │
│ │        │ │                                      │  │
│ │        │ └──────────────────────────────────────┘  │
│ └────────┘                                           │
└──────────────────────────────────────────────────────┘
```

- Sidebar: `var(--arena-surface)`, 280px width, colapsável no mobile
- Header: transparente com blur (`backdrop-filter: blur(12px)`)
- Logo: /logo.png (está em /public do Next.js)
- Nav items: ícones Lucide + texto, hover com `var(--hextech-blue)` glow sutil

### 2. Cards

**Championship Card:**

```
┌─────────────────────────────────────────┐
│ Status Badge ─────────── "ACTIVE" (glow)│
│                                         │
│  Championship Name                      │
│  Ranked Solo/Duo · 8 membros            │
│                                         │
│  ┌─────────────────────────────────┐    │
│  │ 🏆 1º Fulano    ····  342 pts  │    │
│  │ 🥈 2º Ciclano   ····  298 pts  │    │
│  │ 🥉 3º Beltrano  ····  256 pts  │    │
│  └─────────────────────────────────┘    │
│                                         │
│  12 Mar — 30 Mar 2026                   │
└─────────────────────────────────────────┘
```

- Fundo: `var(--arena-surface)` com borda `var(--arena-border)`
- Hover: sutil glow azul hextech na borda
- Status badge: DRAFT (cinza), ACTIVE (verde pulsante), FINISHED (dourado)

**Member Card (no leaderboard):**

```
┌────────────────────────────────────────────┐
│ #1  [Avatar] PlayerName#TAG    342.5 pts   │
│     [Ranked Badge]  Diamond II             │
│     Win: 65%  ·  KDA: 3.2                  │
│     Last match: Yasuo 12/3/8 (+24.5 pts)   │
└────────────────────────────────────────────┘
```

- Posição #1: dourado, #2: prata, #3: bronze, resto: branco
- Glow lateral na cor do tier ranked do jogador
- Avatar usa profile icon da Riot quando disponível

### 3. Score Breakdown Card

```
┌──────────────────────────────────────────┐
│  [Champion Splash bg with dark overlay]  │
│                                          │
│  Yasuo  ·  VITÓRIA  ·  +24.5 pts       │
│                                          │
│  ┌─────┐ ┌─────┐ ┌─────┐ ┌────┐ ┌────┐ │
│  │KILLS│ │DEATH│ │ASSIS│ │ CS │ │WIN │  │
│  │ +36 │ │ -3  │ │ +8  │ │+5.5│ │ +5 │  │
│  │12×3 │ │3×-1 │ │8×1  │ │7.3 │ │    │  │
│  └─────┘ └─────┘ └─────┘ └────┘ └────┘  │
│                                          │
│  25 min · Ranked Solo · 14 Mar 2026      │
└──────────────────────────────────────────┘
```

- Background: champion splash art com gradient `rgba(0,0,0,0.7)` → `rgba(0,0,0,0.9)`
- Kills em verde, Deaths em vermelho, Assists em ciano, CS em dourado, Win em verde brilhante
- Os multiplicadores (ex: `12×3`) aparecem em texto menor como detalhe

### 4. Leaderboard Table

```
┌──────┬──────────┬────────────┬──────┬──────┬────────┐
│ RANK │ PLAYER   │ ACCOUNT    │ W/L  │ KDA  │ POINTS │
├──────┼──────────┼────────────┼──────┼──────┼────────┤
│ 🏆 1 │ [Avatar] │ Name#TAG   │ 15/5 │ 3.8  │ 342.5  │
│      │ Fulano   │ Diamond II │      │      │   ▲12  │
├──────┼──────────┼────────────┼──────┼──────┼────────┤
│ ▲ 2  │ [Avatar] │ Name#TAG   │ 12/8 │ 2.9  │ 298.0  │
│      │ Ciclano  │ Gold I     │      │      │   ▲8   │
└──────┴──────────┴────────────┴──────┴──────┴────────┘
```

- Row #1 tem background gradient dourado sutil
- Rows #2-3 têm destaque prata/bronze
- Coluna POINTS: número grande + delta (setas ▲▼ com pontos ganhos na última partida)
- Hover na row: expande mostrando últimas 3 partidas inline

### 5. Login Page

```
┌──────────────────────────────────────────────────────┐
│                                                      │
│     [Champion Splash Art — fullscreen background]    │
│     (ex: splash art de Jinx ou Ahri com overlay)     │
│                                                      │
│              ┌─────────────────────┐                 │
│              │                     │                 │
│              │  RACING OF LEGENDS  │                 │
│              │  (logo em Beaufort) │                 │
│              │                     │                 │
│              │  ┌───────────────┐  │                 │
│              │  │ Login Google  │  │                 │
│              │  └───────────────┘  │                 │
│              │  ┌───────────────┐  │                 │
│              │  │ Login Discord │  │                 │
│              │  └───────────────┘  │                 │
│              │                     │                 │
│              └─────────────────────┘                 │
│              (glassmorphism card)                     │
│                                                      │
└──────────────────────────────────────────────────────┘
```

- Background: splash art de campeão icônico, com blur leve + dark overlay
- Card central: glassmorphism (`backdrop-filter: blur(16px)`, `bg-white/5`)
- Botões OAuth: fundo escuro com ícone colorido, hover com glow

---

## Efeitos Visuais e Micro-interações

| Elemento                  | Efeito                                                                         |
| ------------------------- | ------------------------------------------------------------------------------ |
| Sidebar nav item ativo    | Barra lateral azul hextech + background sutil                                  |
| Card hover                | Borda ganha glow azul suave (`box-shadow: 0 0 20px var(--hextech-blue) / 20%`) |
| Posição #1 no leaderboard | Texto dourado + shimmer animation (gradiente movendo)                          |
| Status ACTIVE             | Dot verde com pulse animation                                                  |
| Score positivo            | Texto verde com fade-in                                                        |
| Score negativo            | Texto vermelho                                                                 |
| Transição de página       | Fade + slide-up (via tw-animate-css)                                           |
| Ranked badge              | Glow na cor do tier (box-shadow animado)                                       |
| Botão primário hover      | Scale 1.02 + glow hextech intensificado                                        |
| Toast de sucesso          | Borda esquerda azul hextech                                                    |
| Toast de erro             | Borda esquerda vermelha                                                        |

---

## Páginas a Desenhar no Figma

### Ordem de prioridade (fluxo do usuário)

| #   | Página                                | Componentes chave                                  | Estado(s)                          |
| --- | ------------------------------------- | -------------------------------------------------- | ---------------------------------- |
| 1   | **Login**                             | Logo, botões OAuth, background splash              | Default, loading                   |
| 2   | **Championships List**                | Championship cards, empty state, filtros           | Com dados, vazio, loading          |
| 3   | **Championship Detail** (leaderboard) | Leaderboard table, member cards, info header       | ACTIVE, FINISHED, sem membros      |
| 4   | **Create Championship**               | Form completo, scoring config, date picker         | Passo a passo ou form único        |
| 5   | **Championship Settings**             | Form de edição, danger zone (delete)               | DRAFT only                         |
| 6   | **Profile**                           | User info, Riot account linking, verification flow | Sem conta, verificando, verificado |
| 7   | **Friends**                           | Friends list, pending requests, search/add form    | Com amigos, vazio, pending         |
| 8   | **Score History Dialog**              | Score breakdown cards, paginação                   | Com scores, loading                |
| 9   | **Invite Member Sheet**               | Lista de amigos para convidar, search              | Seleção, enviando                  |
| 10  | **Sidebar + Header**                  | Navigation, user menu, mobile nav                  | Expandido, colapsado, mobile       |
| 11  | **Component Library**                 | Todos os componentes isolados                      | Variações e estados                |

### Para cada página, criar no Figma:

- **Desktop** (1440×900) — layout principal
- **Mobile** (375×812) — layout responsivo
- **Dark mode** (padrão) — todas as páginas

---

## Workflow de Implementação no Figma

### Fase 1: Setup do arquivo Figma

1. Criar arquivo "Racing of Legends — Design System"
2. Criar página "🎨 Design Tokens" — cores, tipografia, espaçamento, sombras
3. Criar página "🧩 Components" — todos os componentes com variantes
4. Criar páginas por tela — "01 Login", "02 Championships", etc.

### Fase 2: Design Tokens no Figma

1. Criar color styles com todos os tokens da paleta (hextech, arena, tiers, semânticos)
2. Criar text styles (Display, Heading, Body, Mono/Data)
3. Criar effect styles (glow azul, glow dourado, glassmorphism, sombras)
4. Configurar grid layout (12 colunas, 1440px com gutter 24px)

### Fase 3: Component Library

1. **Atoms:** Button (primary/secondary/ghost/destructive), Badge, Avatar, Input, Select
2. **Molecules:** Championship card, Member card, Score breakdown, Ranked badge, Nav item
3. **Organisms:** Sidebar, Header, Leaderboard table, Form sections, Dialog/Sheet

### Fase 4: Screens (uma por uma, na ordem de prioridade)

1. Desenhar cada tela usando os componentes criados
2. Adicionar interações e hover states
3. Criar variantes desktop e mobile
4. Revisar com o usuário antes de seguir para a próxima

### Fase 5: Handoff → Código

- Após aprovação de todos os designs, implementar no código seguindo:
  - `apps/web/README.md` para arquitetura
  - Este plano para tokens de design e componentes
  - Figma como referência visual pixel-perfect

---

## Modificações em `globals.css` (após aprovação do design)

O `globals.css` atual usa cores neutras genéricas do shadcn. Após aprovar o design, precisaremos:

1. Substituir todas as CSS variables `:root` e `.dark` pelos tokens da paleta "Hextech Dark Arena"
2. Adicionar as custom properties de marca (`--hextech-blue`, `--hextech-gold`, etc.)
3. Adicionar as cores de tier ranked
4. Adicionar as cores semânticas de match (win, loss, kills, etc.)
5. Atualizar as fontes (adicionar Cinzel/Exo 2 ou Beaufort/Spiegel)
6. O app será **dark mode por padrão** — o `:root` terá as cores escuras

---

## Arquivos a modificar/criar

| Arquivo                        | Ação                                     |
| ------------------------------ | ---------------------------------------- |
| Figma file                     | Criar do zero via Figma MCP              |
| `apps/web/src/app/globals.css` | Refatorar paleta para Hextech Dark Arena |
| `apps/web/src/app/layout.tsx`  | Adicionar fontes display (Cinzel/Exo 2)  |
| `apps/web/src/lib/ddragon.ts`  | Helper para URLs do Data Dragon CDN      |

---

## Verificação

1. Arquivo Figma com todas as 11 telas desenhadas (desktop + mobile)
2. Component library no Figma com variantes
3. Paleta de cores verificada em contraste (WCAG AA mínimo para textos)
4. Todos os assets da Riot renderizam corretamente (URLs do DDragon)
5. Responsividade verificada em ambos os breakpoints
