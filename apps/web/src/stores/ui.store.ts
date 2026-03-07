import { create } from 'zustand';

interface UIState {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;

  inviteSheetOpen: boolean;
  inviteSheetChampionshipId: string | null;
  openInviteSheet: (championshipId: string) => void;
  closeInviteSheet: () => void;

  scoreHistoryDialog: { open: boolean; memberId: string | null };
  openScoreHistory: (memberId: string) => void;
  closeScoreHistory: () => void;
}

export const useUIStore = create<UIState>(set => ({
  sidebarOpen: false,
  setSidebarOpen: open => set({ sidebarOpen: open }),
  toggleSidebar: () => set(s => ({ sidebarOpen: !s.sidebarOpen })),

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
