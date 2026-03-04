-- CreateTable
CREATE TABLE "friendship" (
    "id" TEXT NOT NULL,
    "requesterId" TEXT NOT NULL,
    "addresseeId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "friendship_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "championship" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "gameMode" TEXT NOT NULL DEFAULT 'RANKED_SOLO_5x5',
    "killPoints" DOUBLE PRECISION NOT NULL DEFAULT 3,
    "deathPoints" DOUBLE PRECISION NOT NULL DEFAULT -1,
    "assistPoints" DOUBLE PRECISION NOT NULL DEFAULT 1,
    "winPoints" DOUBLE PRECISION NOT NULL DEFAULT 5,
    "csPerMinPoints" DOUBLE PRECISION NOT NULL DEFAULT 0.5,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "championship_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "championship_member" (
    "id" TEXT NOT NULL,
    "championshipId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "riotAccountId" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'MEMBER',
    "inviteStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "totalPoints" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "championship_member_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "match" (
    "id" TEXT NOT NULL,
    "riotMatchId" TEXT NOT NULL,
    "gameStartTime" TIMESTAMP(3) NOT NULL,
    "gameDuration" INTEGER NOT NULL,
    "gameMode" TEXT NOT NULL,
    "queueId" INTEGER NOT NULL,
    "platformId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "match_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "match_participant" (
    "id" TEXT NOT NULL,
    "matchId" TEXT NOT NULL,
    "puuid" TEXT NOT NULL,
    "championName" TEXT NOT NULL,
    "kills" INTEGER NOT NULL,
    "deaths" INTEGER NOT NULL,
    "assists" INTEGER NOT NULL,
    "totalMinionsKilled" INTEGER NOT NULL,
    "neutralMinionsKilled" INTEGER NOT NULL,
    "win" BOOLEAN NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "match_participant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "championship_match_score" (
    "id" TEXT NOT NULL,
    "championshipMemberId" TEXT NOT NULL,
    "matchParticipantId" TEXT NOT NULL,
    "points" DOUBLE PRECISION NOT NULL,
    "breakdown" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "championship_match_score_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "friendship_addresseeId_idx" ON "friendship"("addresseeId");

-- CreateIndex
CREATE UNIQUE INDEX "friendship_requesterId_addresseeId_key" ON "friendship"("requesterId", "addresseeId");

-- CreateIndex
CREATE INDEX "championship_ownerId_idx" ON "championship"("ownerId");

-- CreateIndex
CREATE INDEX "championship_member_userId_idx" ON "championship_member"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "championship_member_championshipId_userId_key" ON "championship_member"("championshipId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "match_riotMatchId_key" ON "match"("riotMatchId");

-- CreateIndex
CREATE INDEX "match_participant_puuid_idx" ON "match_participant"("puuid");

-- CreateIndex
CREATE UNIQUE INDEX "match_participant_matchId_puuid_key" ON "match_participant"("matchId", "puuid");

-- CreateIndex
CREATE UNIQUE INDEX "championship_match_score_championshipMemberId_matchParticip_key" ON "championship_match_score"("championshipMemberId", "matchParticipantId");

-- AddForeignKey
ALTER TABLE "friendship" ADD CONSTRAINT "friendship_requesterId_fkey" FOREIGN KEY ("requesterId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "friendship" ADD CONSTRAINT "friendship_addresseeId_fkey" FOREIGN KEY ("addresseeId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "championship" ADD CONSTRAINT "championship_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "championship_member" ADD CONSTRAINT "championship_member_championshipId_fkey" FOREIGN KEY ("championshipId") REFERENCES "championship"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "championship_member" ADD CONSTRAINT "championship_member_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "championship_member" ADD CONSTRAINT "championship_member_riotAccountId_fkey" FOREIGN KEY ("riotAccountId") REFERENCES "riot_account"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "match_participant" ADD CONSTRAINT "match_participant_matchId_fkey" FOREIGN KEY ("matchId") REFERENCES "match"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "championship_match_score" ADD CONSTRAINT "championship_match_score_championshipMemberId_fkey" FOREIGN KEY ("championshipMemberId") REFERENCES "championship_member"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "championship_match_score" ADD CONSTRAINT "championship_match_score_matchParticipantId_fkey" FOREIGN KEY ("matchParticipantId") REFERENCES "match_participant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
