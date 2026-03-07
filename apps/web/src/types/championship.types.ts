export type ChampionshipStatus = 'DRAFT' | 'ACTIVE' | 'FINISHED';
export type GameMode = 'RANKED_SOLO_DUO' | 'RANKED_FLEX' | 'NORMAL' | 'ARAM';

export interface ChampionshipMemberPreview {
  rank: number;
  userId: string;
  name: string;
  points: number;
}

export interface Championship {
  id: string;
  name: string;
  status: ChampionshipStatus;
  gameMode: GameMode;
  startDate: string;
  endDate: string | null;
  ownerId: string;
  memberCount: number;
  topMembers: ChampionshipMemberPreview[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateChampionshipData {
  name: string;
  gameMode: GameMode;
  startDate: string;
  endDate?: string;
}
