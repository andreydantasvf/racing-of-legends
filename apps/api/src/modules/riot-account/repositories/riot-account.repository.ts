import type { RiotAccount } from '../entities/riot-account.entity.js';

export interface CreateRiotAccountData {
  userId: string;
  gameName: string;
  tagLine: string;
  puuid: string;
  region: string;
  profileIconId?: number;
  summonerLevel?: number;
  summonerId?: string;
  verified?: boolean;
  verificationIconId?: number;
}

export interface UpdateRiotAccountData {
  gameName?: string;
  tagLine?: string;
  puuid?: string;
  profileIconId?: number;
  summonerLevel?: number;
  summonerId?: string;
  verified?: boolean;
  verificationIconId?: number | null;
}

export abstract class RiotAccountRepository {
  abstract findById(id: string): Promise<RiotAccount | null>;
  abstract findByUserId(userId: string): Promise<RiotAccount | null>;
  abstract findByPuuid(puuid: string): Promise<RiotAccount | null>;
  abstract findAllVerified(): Promise<RiotAccount[]>;
  abstract create(data: CreateRiotAccountData): Promise<RiotAccount>;
  abstract update(
    id: string,
    data: UpdateRiotAccountData
  ): Promise<RiotAccount>;
  abstract delete(id: string): Promise<void>;
}
