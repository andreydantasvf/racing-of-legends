/**
 * Compile-time contract verification between API DTOs and @repo/types.
 *
 * This file has ZERO runtime impact — it contains only type-level assertions.
 * If any line here produces a TypeScript error, it means a DTO has diverged
 * from the shared interface contract that the frontend depends on.
 *
 * How it works:
 *   SerializeDTO<T> converts Date → string recursively, mirroring JSON.stringify.
 *   AssertExtends<SerializeDTO<DTO>, SharedType> fails to compile if they diverge.
 */

import type {
  User,
  UserSummary,
  RiotAccount,
  Friendship,
  Championship,
  ChampionshipMember,
  ChampionshipScore,
  PendingInvite,
  AssertExtends,
  SerializeDTO
} from '@repo/types';

import type { UserResponseDto } from './modules/user/dto/user-response.dto.js';
import type { UserSummaryDto } from './modules/user/dto/user-summary.dto.js';
import type { RiotAccountResponseDto } from './modules/riot-account/dto/riot-account-response.dto.js';
import type { FriendshipResponseDto } from './modules/friendship/dto/friendship-response.dto.js';
import type { ChampionshipResponseDto } from './modules/championship/dto/championship-response.dto.js';
import type { ChampionshipMemberResponseDto } from './modules/championship/dto/championship-member-response.dto.js';
import type { ChampionshipScoreResponseDto } from './modules/championship/dto/championship-score-response.dto.js';
import type { PendingInviteResponseDto } from './modules/championship/dto/pending-invite-response.dto.js';

// ─── User ────────────────────────────────────────────────────────────────────
type _CheckUser = AssertExtends<SerializeDTO<UserResponseDto>, User>;
type _CheckUserSummary = AssertExtends<
  SerializeDTO<UserSummaryDto>,
  UserSummary
>;

// ─── Riot Account ─────────────────────────────────────────────────────────────
type _CheckRiotAccount = AssertExtends<
  SerializeDTO<RiotAccountResponseDto>,
  RiotAccount
>;

// ─── Friendship ───────────────────────────────────────────────────────────────
type _CheckFriendship = AssertExtends<
  SerializeDTO<FriendshipResponseDto>,
  Friendship
>;

// ─── Championship ─────────────────────────────────────────────────────────────
type _CheckChampionship = AssertExtends<
  SerializeDTO<ChampionshipResponseDto>,
  Championship
>;
type _CheckChampionshipMember = AssertExtends<
  SerializeDTO<ChampionshipMemberResponseDto>,
  ChampionshipMember
>;
type _CheckChampionshipScore = AssertExtends<
  SerializeDTO<ChampionshipScoreResponseDto>,
  ChampionshipScore
>;
type _CheckPendingInvite = AssertExtends<
  SerializeDTO<PendingInviteResponseDto>,
  PendingInvite
>;

// Prevent "unused type" tree-shaking — referenced but never evaluated at runtime
export type ContractChecks = [
  _CheckUser,
  _CheckUserSummary,
  _CheckRiotAccount,
  _CheckFriendship,
  _CheckChampionship,
  _CheckChampionshipMember,
  _CheckChampionshipScore,
  _CheckPendingInvite
];
