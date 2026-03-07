export type RiotRegion =
  | 'br1'
  | 'na1'
  | 'euw1'
  | 'eune1'
  | 'kr'
  | 'jp1'
  | 'tr1'
  | 'ru'
  | 'la1'
  | 'la2'
  | 'oc1';

export interface RiotAccount {
  id: string;
  userId: string;
  gameName: string;
  tagLine: string;
  puuid: string;
  region: RiotRegion;
  verified: boolean;
  verificationIconId: number | null;
  profileIconId: number | null;
  summonerLevel: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface LinkRiotAccountData {
  gameName: string;
  tagLine: string;
  region: RiotRegion;
}
