import type { UserSummary } from './user.js';
import type { RiotAccountSummary } from './riot-account.js';

export type ChampionshipStatus = 'DRAFT' | 'ACTIVE' | 'FINISHED';
export type GameMode = 'RANKED_SOLO_5x5' | 'RANKED_FLEX_5x5';
export type MemberRole = 'OWNER' | 'MEMBER';
export type InviteStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED';

export interface Championship {
  id: string;
  name: string;
  ownerId: string;
  status: ChampionshipStatus;
  gameMode: GameMode;
  startDate: string | null;
  endDate: string | null;
  killPoints: number;
  deathPoints: number;
  assistPoints: number;
  winPoints: number;
  lossPoints: number;
  csPerMinPoints: number;
  memberCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ChampionshipMember {
  id: string;
  userId: string;
  role: MemberRole;
  inviteStatus: InviteStatus;
  totalPoints: number;
  user: UserSummary;
  riotAccount: RiotAccountSummary | null;
  lastPolledAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ScoreBreakdown {
  kills: number;
  deaths: number;
  assists: number;
  win: number;
  loss: number;
  cs: number;
}

export interface ScoreMatch {
  riotMatchId: string;
  gameMode: string;
  gameStartTime: string;
  gameDuration: number;
}

export interface ScoreParticipant {
  championName: string;
  kills: number;
  deaths: number;
  assists: number;
  totalMinionsKilled: number;
  neutralMinionsKilled: number;
  win: boolean;
  remake: boolean;
}

export interface ChampionshipScore {
  id: string;
  points: number;
  breakdown: ScoreBreakdown;
  match: ScoreMatch;
  participant: ScoreParticipant;
  createdAt: string;
}

export interface PendingInvite {
  id: string;
  inviteStatus: 'PENDING';
  createdAt: string;
  championship: Championship;
  invitedBy: {
    id: string;
    name: string;
    image: string | null;
    riotAccount: {
      gameName: string;
      tagLine: string;
      profileIconId: number | null;
    } | null;
  };
}
