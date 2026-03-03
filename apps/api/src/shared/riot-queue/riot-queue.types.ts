export enum RiotJobPriority {
  CRITICAL = 1,
  NORMAL = 5,
  LOW = 10
}

export interface RiotApiJobData {
  url: string;
  headers: Record<string, string>;
  cacheKey?: string;
  cacheTtl?: number;
}

export interface RiotApiJobResult<T = unknown> {
  data: T | null;
  fromCache: boolean;
}
