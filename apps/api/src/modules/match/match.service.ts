import { Injectable, Logger } from '@nestjs/common';
import { RiotApiService } from '../../shared/riot/riot-api.service';
import { RiotJobPriority } from '../../shared/riot-queue/riot-queue.types';
import type { RiotRegion } from '../../shared/riot/riot-region.enum';
import {
  MatchRepository,
  type MatchWithParticipants
} from './repositories/match.repository';

@Injectable()
export class MatchService {
  private readonly logger = new Logger(MatchService.name);

  constructor(
    private readonly matchRepository: MatchRepository,
    private readonly riotApiService: RiotApiService
  ) {}

  /**
   * Returns match from DB if already stored; otherwise fetches from Riot API,
   * persists Match + all MatchParticipants, and returns the result.
   */
  async findOrFetchMatch(
    region: RiotRegion,
    riotMatchId: string,
    priority: RiotJobPriority = RiotJobPriority.CRITICAL
  ): Promise<MatchWithParticipants | null> {
    // 1. Try DB first
    const existing = await this.matchRepository.findByRiotMatchId(riotMatchId);
    if (existing) return existing;

    // 2. Fetch from Riot API
    const riotMatch = await this.riotApiService.getMatchById(
      region,
      riotMatchId,
      priority
    );
    if (!riotMatch) {
      this.logger.warn(`Match not found in Riot API: ${riotMatchId}`);
      return null;
    }

    // 3. Persist to DB
    const { info } = riotMatch;
    const match = await this.matchRepository.create(
      {
        riotMatchId,
        gameStartTime: new Date(info.gameStartTimestamp),
        gameDuration: info.gameDuration,
        gameMode: info.gameMode,
        queueId: info.queueId,
        platformId: info.platformId
      },
      info.participants.map(p => ({
        puuid: p.puuid,
        championName: p.championName,
        kills: p.kills,
        deaths: p.deaths,
        assists: p.assists,
        totalMinionsKilled: p.totalMinionsKilled,
        neutralMinionsKilled: p.neutralMinionsKilled,
        win: p.win,
        remake: p.gameEndedInEarlySurrender ?? false
      }))
    );

    this.logger.log(
      `Match persisted: ${riotMatchId} (${match.participants.length} participants)`
    );
    return match;
  }

  findByRiotMatchId(
    riotMatchId: string
  ): Promise<MatchWithParticipants | null> {
    return this.matchRepository.findByRiotMatchId(riotMatchId);
  }

  /**
   * Returns recent match IDs for a given puuid from Riot API.
   * Used by the polling service.
   */
  getRecentMatchIds(
    region: RiotRegion,
    puuid: string,
    options?: { startTime?: number; queue?: number; count?: number },
    priority: RiotJobPriority = RiotJobPriority.NORMAL
  ): Promise<string[]> {
    return this.riotApiService.getMatchIdsByPuuid(
      region,
      puuid,
      options,
      priority
    );
  }
}
