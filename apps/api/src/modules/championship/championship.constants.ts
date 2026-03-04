export enum GameMode {
  RANKED_SOLO_5x5 = 'RANKED_SOLO_5x5',
  RANKED_FLEX_5x5 = 'RANKED_FLEX_5x5'
}

export const GAME_MODE_QUEUE_MAP: Record<string, number> = {
  RANKED_SOLO_5x5: 420,
  RANKED_FLEX_5x5: 440
};
