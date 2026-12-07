# Racing of Legends

Campeonatos de League of Legends entre amigos. Você cria o campeonato, define quanto vale cada estatística, convida os amigos e o sistema busca as partidas ranqueadas na Riot API e atualiza o placar.

![Página inicial do Racing of Legends](docs/home.png)

## Funcionalidades

- **Login** com Google ou Discord.
- **Verificação da conta Riot** pela troca do ícone de invocador, para ninguém vincular a conta de outra pessoa.
- **Amigos e convites:** o dono do campeonato convida amigos com conta Riot verificada.
- **Campeonatos** em fila solo/duo ou flex, com ciclo rascunho → ativo → encerrado.
- **Pontuação configurável** por abates, mortes, assistências, vitória, derrota e CS por minuto. Remakes não pontuam.
- **Placar e histórico** de pontos partida a partida.

## Como funciona

A cada 5 minutos um cron percorre os campeonatos ativos, busca as partidas novas de cada participante, calcula os pontos e atualiza o placar. Campeonatos com a data final vencida são encerrados automaticamente.

```mermaid
flowchart LR
  W[Web · Next.js] --> A[API · NestJS]
  A --> P[(PostgreSQL)]
  A --> Q[Fila BullMQ com prioridade]
  Q --> C{Cache no Redis?}
  C -- não --> L[Rate limiter em Lua] --> R[Riot API]
```

## Decisões técnicas

- **Limite da Riot API respeitado num só lugar.** As chamadas passam por uma fila BullMQ e um script Lua atômico no Redis, que controla duas janelas (por segundo e por 2 minutos).
- **Resposta 429 pausa a fila** pelo tempo pedido pela Riot e a chamada é repetida.
- **Prioridade para o usuário:** ações feitas na tela passam à frente das consultas do cron.
- **Cache por tipo de dado** no Redis, para não repetir consultas.
- **Repository atrás de classes abstratas,** separando regras de negócio do Prisma.
- **Tipos compartilhados** entre API e web no monorepo (`packages/types`).

## Stack

| Camada | Tecnologias |
| --- | --- |
| Web | Next.js 16, React 19, Tailwind CSS 4, TanStack Query, Zustand, Zod |
| API | NestJS 11, Prisma 7, Better Auth, BullMQ, Swagger |
| Dados | PostgreSQL 16, Redis 7 |
| Repositório | Turborepo, pnpm, Docker Compose |

## Como rodar

Pré-requisitos: Docker, credenciais OAuth do Google ou Discord e uma chave da [Riot Games API](https://developer.riotgames.com/).

```bash
git clone https://github.com/andreydantasvf/racing-of-legends.git
cd racing-of-legends
cp .env.example .env   # preencha OAuth, RIOT_API_KEY e BETTER_AUTH_SECRET
docker compose up
```

| Serviço | Endereço |
| --- | --- |
| Web | http://localhost:3001 |
| API | http://localhost:3000/api |
| Swagger | http://localhost:3000/docs |

## Estrutura

```
apps/
  api/        NestJS: modules/ (domínio) e shared/ (Riot, fila, cache, Redis)
  web/        Next.js
packages/
  types/      tipos compartilhados
docs/         plano inicial de implementação
```
