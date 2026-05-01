import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ChampionshipRepository } from './repositories/championship.repository';
import {
  ChampionshipMemberRepository,
  type ChampionshipMemberWithDetails
} from './repositories/championship-member.repository';
import { ChampionshipMatchScoreRepository } from './repositories/championship-match-score.repository';
import { ChampionshipScoreService } from './championship-score.service';
import { MatchService } from '../match/match.service';
import { RiotJobPriority } from '../../shared/riot-queue/riot-queue.types';
import {
  PLATFORM_TO_REGION,
  type RiotPlatform
} from '../../shared/riot/riot-region.enum';
import { GAME_MODE_QUEUE_MAP } from './championship.constants';
import type { Championship } from './entities/championship.entity.js';

@Injectable()
export class ChampionshipPollingService {
  private readonly logger = new Logger(ChampionshipPollingService.name);

  constructor(
    private readonly championshipRepository: ChampionshipRepository,
    private readonly memberRepository: ChampionshipMemberRepository,
    private readonly scoreRepository: ChampionshipMatchScoreRepository,
    private readonly scoreService: ChampionshipScoreService,
    private readonly matchService: MatchService
  ) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async pollActiveChampionships(): Promise<void> {
    this.logger.log('Polling active championships...');

    const championships = await this.championshipRepository.findAllActive();
    this.logger.log(`Found ${championships.length} active championship(s)`);

    for (const championship of championships) {
      await this.processChampionship(championship);
    }
  }

  private async processChampionship(championship: Championship): Promise<void> {
    // Auto-finish if endDate has passed
    if (championship.endDate < new Date()) {
      this.logger.log(
        `Auto-finishing championship ${championship.id} ("${championship.name}")`
      );
      await this.championshipRepository.update(championship.id, {
        status: 'FINISHED'
      });
      return;
    }

    const members = await this.memberRepository.findAcceptedByChampionshipId(
      championship.id
    );

    for (const member of members) {
      if (!member.riotAccount?.puuid) continue;

      try {
        await this.processMember(championship, member);
      } catch (err) {
        this.logger.error(
          `Failed processing member ${member.id} in championship ${championship.id}: ${(err as Error).message}`
        );
      }
    }
  }

  private async processMember(
    championship: Championship,
    member: ChampionshipMemberWithDetails
  ): Promise<void> {
    if (!member.riotAccount) return;
    const { puuid, region } = member.riotAccount;
    if (!puuid) return;

    const riotRegion = PLATFORM_TO_REGION[region as RiotPlatform];
    if (!riotRegion) {
      this.logger.warn(
        `Unknown platform "${region}" for member ${member.id}, skipping`
      );
      return;
    }

    if (!championship.startDate) {
      this.logger.warn(
        `Championship ${championship.id} is ACTIVE but has no startDate, skipping member ${member.id}`
      );
      return;
    }
    const startTime = Math.floor(championship.startDate.getTime() / 1000);
    const queueId = GAME_MODE_QUEUE_MAP[championship.gameMode];

    const matchIds = await this.matchService.getRecentMatchIds(
      riotRegion,
      puuid,
      { startTime, queue: queueId },
      RiotJobPriority.NORMAL
    );

    const processedIds = await this.scoreRepository.findProcessedMatchIds(
      member.id
    );
    const newMatchIds = matchIds.filter(id => !processedIds.includes(id));

    // Always update lastPolledAt, even when no new matches
    await this.memberRepository.updateLastPolledAt(member.id);

    if (newMatchIds.length === 0) return;

    this.logger.log(
      `${newMatchIds.length} new match(es) for member ${member.id} in championship ${championship.id}`
    );

    for (const riotMatchId of newMatchIds) {
      try {
        const match = await this.matchService.findOrFetchMatch(
          riotRegion,
          riotMatchId,
          RiotJobPriority.NORMAL
        );

        if (!match) continue;

        const participant = match.participants.find(p => p.puuid === puuid);
        if (!participant) continue;

        // Guard against race-condition double-processing
        const alreadyScored =
          await this.scoreRepository.findByMemberAndParticipant(
            member.id,
            participant.id
          );
        if (alreadyScored) continue;

        await this.scoreService.calculateAndSave(
          member,
          participant,
          championship,
          match.gameDuration
        );

        this.logger.log(
          `Scored match ${riotMatchId} for member ${member.id} in championship ${championship.id}`
        );
      } catch (err) {
        this.logger.error(
          `Failed to process match ${riotMatchId} for member ${member.id}: ${(err as Error).message}`
        );
      }
    }
  }
}
