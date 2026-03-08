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
  gameName: string;
  tagLine: string;
  puuid: string | null;
  summonerId: string | null;
  region: string;
  profileIconId: number | null;
  summonerLevel: number | null;
  verified: boolean;
  verificationIconId: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface RiotAccountSummary {
  id: string;
  gameName: string;
  tagLine: string;
  region: string;
  profileIconId: number | null;
  puuid: string | null;
}
