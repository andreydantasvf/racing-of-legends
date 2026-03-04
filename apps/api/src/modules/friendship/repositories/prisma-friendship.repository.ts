import { Injectable } from '@nestjs/common';
import type { Friendship } from '../../../generated/prisma/client.js';
import { PrismaService } from '../../../database/prisma.service';
import {
  FriendshipRepository,
  type FriendshipWithUsers,
  type PaginationOptions
} from './friendship.repository';

const userSelect = { id: true, name: true, image: true };

@Injectable()
export class PrismaFriendshipRepository extends FriendshipRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  findById(id: string): Promise<FriendshipWithUsers | null> {
    return this.prisma.friendship.findUnique({
      where: { id },
      include: {
        requester: { select: userSelect },
        addressee: { select: userSelect }
      }
    });
  }

  findByUsers(
    requesterId: string,
    addresseeId: string
  ): Promise<Friendship | null> {
    return this.prisma.friendship.findFirst({
      where: {
        OR: [
          { requesterId, addresseeId },
          { requesterId: addresseeId, addresseeId: requesterId }
        ]
      }
    });
  }

  findFriends(
    userId: string,
    options?: PaginationOptions
  ): Promise<FriendshipWithUsers[]> {
    return this.prisma.friendship.findMany({
      where: {
        status: 'ACCEPTED',
        OR: [{ requesterId: userId }, { addresseeId: userId }]
      },
      include: {
        requester: { select: userSelect },
        addressee: { select: userSelect }
      },
      orderBy: { updatedAt: 'desc' },
      skip: options?.skip,
      take: options?.take
    });
  }

  countFriends(userId: string): Promise<number> {
    return this.prisma.friendship.count({
      where: {
        status: 'ACCEPTED',
        OR: [{ requesterId: userId }, { addresseeId: userId }]
      }
    });
  }

  findPendingReceived(
    userId: string,
    options?: PaginationOptions
  ): Promise<FriendshipWithUsers[]> {
    return this.prisma.friendship.findMany({
      where: { addresseeId: userId, status: 'PENDING' },
      include: {
        requester: { select: userSelect },
        addressee: { select: userSelect }
      },
      orderBy: { createdAt: 'desc' },
      skip: options?.skip,
      take: options?.take
    });
  }

  countPendingReceived(userId: string): Promise<number> {
    return this.prisma.friendship.count({
      where: { addresseeId: userId, status: 'PENDING' }
    });
  }

  findPendingSent(
    userId: string,
    options?: PaginationOptions
  ): Promise<FriendshipWithUsers[]> {
    return this.prisma.friendship.findMany({
      where: { requesterId: userId, status: 'PENDING' },
      include: {
        requester: { select: userSelect },
        addressee: { select: userSelect }
      },
      orderBy: { createdAt: 'desc' },
      skip: options?.skip,
      take: options?.take
    });
  }

  countPendingSent(userId: string): Promise<number> {
    return this.prisma.friendship.count({
      where: { requesterId: userId, status: 'PENDING' }
    });
  }

  create(data: {
    requesterId: string;
    addresseeId: string;
  }): Promise<FriendshipWithUsers> {
    return this.prisma.friendship.create({
      data,
      include: {
        requester: { select: userSelect },
        addressee: { select: userSelect }
      }
    });
  }

  updateStatus(id: string, status: string): Promise<FriendshipWithUsers> {
    return this.prisma.friendship.update({
      where: { id },
      data: { status },
      include: {
        requester: { select: userSelect },
        addressee: { select: userSelect }
      }
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.friendship.delete({ where: { id } });
  }

  async areFriends(userIdA: string, userIdB: string): Promise<boolean> {
    const friendship = await this.prisma.friendship.findFirst({
      where: {
        status: 'ACCEPTED',
        OR: [
          { requesterId: userIdA, addresseeId: userIdB },
          { requesterId: userIdB, addresseeId: userIdA }
        ]
      }
    });
    return friendship !== null;
  }
}
