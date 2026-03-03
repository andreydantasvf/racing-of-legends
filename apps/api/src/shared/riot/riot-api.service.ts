import {
  BadGatewayException,
  Injectable,
  InternalServerErrorException,
  Logger,
  ServiceUnavailableException
} from '@nestjs/common';
import { isAxiosError } from 'axios';
import { HttpService } from '../http/http.service';
import {
  RiotRegion,
  RiotPlatform,
  PLATFORM_TO_REGION
} from './riot-region.enum';
import type {
  RiotAccountResponse,
  RiotSummonerResponse
} from './riot-api.types';

@Injectable()
export class RiotApiService {
  private readonly logger = new Logger(RiotApiService.name);
  private readonly apiKey = process.env.RIOT_API_KEY;

  constructor(private readonly http: HttpService) {}

  async getAccountByRiotId(
    region: RiotRegion,
    gameName: string,
    tagLine: string
  ): Promise<RiotAccountResponse | null> {
    const url = `https://${region}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}`;
    return this.request<RiotAccountResponse>(url);
  }

  async getSummonerByPuuid(
    platform: RiotPlatform,
    puuid: string
  ): Promise<RiotSummonerResponse | null> {
    const url = `https://${platform}.api.riotgames.com/lol/summoner/v4/summoners/by-puuid/${encodeURIComponent(puuid)}`;
    return this.request<RiotSummonerResponse>(url);
  }

  getRegionForPlatform(platform: RiotPlatform): RiotRegion {
    return PLATFORM_TO_REGION[platform];
  }

  private async request<T>(url: string): Promise<T | null> {
    try {
      return await this.http.get<T>(url, {
        headers: { 'X-Riot-Token': this.apiKey }
      });
    } catch (error) {
      if (isAxiosError(error)) {
        const status = error.response?.status;

        if (status === 404) {
          return null;
        }

        if (status === 429) {
          this.logger.warn(`Riot API rate limited: ${url}`);
          throw new ServiceUnavailableException(
            'Riot API rate limit exceeded. Please try again later'
          );
        }

        if (status === 401 || status === 403) {
          this.logger.error(`Riot API authentication error: ${url}`);
          throw new InternalServerErrorException(
            'Riot API authentication failed'
          );
        }

        if (status && status >= 500) {
          this.logger.error(`Riot API server error ${status}: ${url}`);
          throw new BadGatewayException('Riot API is currently unavailable');
        }
      }

      throw error;
    }
  }
}
