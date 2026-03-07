import { create } from 'zustand';

interface UIState {
  inviteSheetOpen: boolean;
  inviteSheetChampionshipId: string | null;
  openInviteSheet: (championshipId: string) => void;
  closeInviteSheet: () => void;

  scoreHistoryDialog: {
    open: boolean;
    memberId: string | null;
  };
  openScoreHistory: (memberId: string) => void;
  closeScoreHistory: () => void;
}

export const useUIStore = create<UIState>(set => ({
  inviteSheetOpen: false,
  inviteSheetChampionshipId: null,
  openInviteSheet: championshipId =>
    set({ inviteSheetOpen: true, inviteSheetChampionshipId: championshipId }),
  closeInviteSheet: () =>
    set({ inviteSheetOpen: false, inviteSheetChampionshipId: null }),

  scoreHistoryDialog: { open: false, memberId: null },
  openScoreHistory: memberId =>
    set({ scoreHistoryDialog: { open: true, memberId } }),
  closeScoreHistory: () =>
    set({ scoreHistoryDialog: { open: false, memberId: null } })
}));
