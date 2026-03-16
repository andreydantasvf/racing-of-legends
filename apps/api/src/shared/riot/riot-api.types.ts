export interface RiotAccountResponse {
  puuid: string;
  gameName: string;
  tagLine: string;
}

export interface RiotSummonerResponse {
  id: string;
  puuid: string;
  profileIconId: number;
  summonerLevel: number;
}

export interface RiotMatchParticipant {
  puuid: string;
  championName: string;
  kills: number;
  deaths: number;
  assists: number;
  totalMinionsKilled: number;
  neutralMinionsKilled: number;
  win: boolean;
  gameEndedInEarlySurrender: boolean;
  riotIdGameName: string;
  riotIdTagline: string;
  teamPosition: string;
}

export interface RiotMatchResponse {
  metadata: {
    matchId: string;
    participants: string[]; // PUUIDs
  };
  info: {
    gameDuration: number; // seconds
    gameStartTimestamp: number; // epoch ms
    queueId: number;
    platformId: string;
    gameMode: string;
    participants: RiotMatchParticipant[];
  };
}
