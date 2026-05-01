import type { Championship } from '../entities/championship.entity.js';

export type CreateChampionshipData = {
  name: string;
  ownerId: string;
  startDate?: Date | null;
  endDate: Date;
  gameMode?: string;
  killPoints?: number;
  deathPoints?: number;
  assistPoints?: number;
  winPoints?: number;
  csPerMinPoints?: number;
};

export type UpdateChampionshipData = Partial<
  Omit<CreateChampionshipData, 'ownerId'>
> & { status?: string };

export type PaginationOptions = { skip?: number; take?: number };

export abstract class ChampionshipRepository {
  abstract findById(id: string): Promise<Championship | null>;
  abstract findByUserId(
    userId: string,
    status?: string,
    options?: PaginationOptions
  ): Promise<Championship[]>;
  abstract countByUserId(userId: string, status?: string): Promise<number>;
  abstract findAllActive(): Promise<Championship[]>;
  abstract create(data: CreateChampionshipData): Promise<Championship>;
  abstract update(
    id: string,
    data: UpdateChampionshipData
  ): Promise<Championship>;
  abstract delete(id: string): Promise<void>;
}
