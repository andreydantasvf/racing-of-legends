export enum RiotRegion {
  AMERICAS = 'americas',
  EUROPE = 'europe',
  ASIA = 'asia',
  SEA = 'sea'
}

export enum RiotPlatform {
  BR1 = 'br1',
  EUN1 = 'eun1',
  EUW1 = 'euw1',
  JP1 = 'jp1',
  KR = 'kr',
  LA1 = 'la1',
  LA2 = 'la2',
  ME1 = 'me1',
  NA1 = 'na1',
  OC1 = 'oc1',
  PH2 = 'ph2',
  RU = 'ru',
  SG2 = 'sg2',
  TH2 = 'th2',
  TR1 = 'tr1',
  TW2 = 'tw2',
  VN2 = 'vn2'
}

export const PLATFORM_TO_REGION: Record<RiotPlatform, RiotRegion> = {
  [RiotPlatform.NA1]: RiotRegion.AMERICAS,
  [RiotPlatform.BR1]: RiotRegion.AMERICAS,
  [RiotPlatform.LA1]: RiotRegion.AMERICAS,
  [RiotPlatform.LA2]: RiotRegion.AMERICAS,
  [RiotPlatform.EUW1]: RiotRegion.EUROPE,
  [RiotPlatform.EUN1]: RiotRegion.EUROPE,
  [RiotPlatform.TR1]: RiotRegion.EUROPE,
  [RiotPlatform.ME1]: RiotRegion.EUROPE,
  [RiotPlatform.RU]: RiotRegion.EUROPE,
  [RiotPlatform.KR]: RiotRegion.ASIA,
  [RiotPlatform.JP1]: RiotRegion.ASIA,
  [RiotPlatform.OC1]: RiotRegion.SEA,
  [RiotPlatform.PH2]: RiotRegion.SEA,
  [RiotPlatform.SG2]: RiotRegion.SEA,
  [RiotPlatform.TH2]: RiotRegion.SEA,
  [RiotPlatform.TW2]: RiotRegion.SEA,
  [RiotPlatform.VN2]: RiotRegion.SEA
};
