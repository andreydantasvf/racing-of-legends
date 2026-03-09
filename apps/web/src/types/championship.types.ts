import type { GameMode } from '@repo/types';

export type {
  ChampionshipStatus,
  GameMode,
  MemberRole,
  InviteStatus,
  Championship,
  ChampionshipMember,
  ChampionshipScore,
  PendingInvite,
  ScoreBreakdown,
  ScoreMatch,
  ScoreParticipant,
  RiotAccountSummary
} from '@repo/types';

export interface CreateChampionshipData {
  name: string;
  gameMode: GameMode;
  startDate: string;
  endDate?: string;
  killPoints: number;
  deathPoints: number;
  assistPoints: number;
  winPoints: number;
  lossPoints?: number;
  csPerMinPoints: number;
}

export interface UpdateChampionshipData {
  name?: string;
  startDate?: string;
  endDate?: string;
  killPoints?: number;
  deathPoints?: number;
  assistPoints?: number;
  winPoints?: number;
  lossPoints?: number;
  csPerMinPoints?: number;
}
