export type ChampionshipStatus = 'DRAFT' | 'ACTIVE' | 'FINISHED';
export type GameMode = 'RANKED_SOLO_5x5' | 'RANKED_FLEX_5x5';
export type MemberRole = 'OWNER' | 'MEMBER';
export type InviteStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED';

export interface Championship {
  id: string;
  name: string;
  status: ChampionshipStatus;
  gameMode: GameMode;
  startDate: string;
  endDate: string | null;
  ownerId: string;
  memberCount: number;
  killPoints: number;
  deathPoints: number;
  assistPoints: number;
  winPoints: number;
  csPerMinPoints: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateChampionshipData {
  name: string;
  gameMode: GameMode;
  startDate: string;
  endDate?: string;
  killPoints: number;
  deathPoints: number;
  assistPoints: number;
  winPoints: number;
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
  csPerMinPoints?: number;
}

export interface RiotAccountSummary {
  id: string;
  gameName: string;
  tagLine: string;
  region: string;
  profileIconId: number | null;
  puuid: string | null;
}

export interface ChampionshipMember {
  id: string;
  userId: string;
  championshipId: string;
  role: MemberRole;
  inviteStatus: InviteStatus;
  totalPoints: number;
  lastPolledAt: string | null;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string;
    image: string | null;
  };
  riotAccount: RiotAccountSummary | null;
}

export interface ScoreBreakdown {
  killPoints: number;
  deathPoints: number;
  assistPoints: number;
  winPoints: number;
  csPerMinPoints: number;
  total: number;
}

export interface ScoreEntry {
  id: string;
  memberId: string;
  matchId: string;
  champion: string;
  win: boolean;
  kills: number;
  deaths: number;
  assists: number;
  csPerMin: number;
  durationMinutes: number;
  breakdown: ScoreBreakdown;
  createdAt: string;
}
