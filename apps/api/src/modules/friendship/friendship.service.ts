import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException
} from '@nestjs/common';
import { UserService } from '../user/user.service';
import type { CreateFriendshipDto } from './dto/create-friendship.dto';
import type { FriendshipResponseDto } from './dto/friendship-response.dto';
import { FriendshipRepository } from './repositories/friendship.repository';
import { PaginatedResponseDto } from '../../shared/dto/paginated-response.dto';

@Injectable()
export class FriendshipService {
  constructor(
    private readonly friendshipRepository: FriendshipRepository,
    private readonly userService: UserService
  ) {}

  async create(
    requesterId: string,
    dto: CreateFriendshipDto
  ): Promise<FriendshipResponseDto> {
    const { addresseeId } = dto;

    if (requesterId === addresseeId) {
      throw new BadRequestException(
        'Você não pode enviar pedido de amizade para si mesmo'
      );
    }

    // findById throws NotFoundException if user not found
    await this.userService.findById(addresseeId);

    const existing = await this.friendshipRepository.findByUsers(
      requesterId,
      addresseeId
    );
    if (existing) {
      throw new ConflictException(
        'Já existe um pedido de amizade ou amizade entre estes usuários'
      );
    }

    return this.friendshipRepository.create({ requesterId, addresseeId });
  }

  async findFriends(
    userId: string,
    page: number,
    limit: number
  ): Promise<PaginatedResponseDto<FriendshipResponseDto>> {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.friendshipRepository.findFriends(userId, { skip, take: limit }),
      this.friendshipRepository.countFriends(userId)
    ]);
    return new PaginatedResponseDto(data, total, page, limit);
  }

  async findPendingReceived(
    userId: string,
    page: number,
    limit: number
  ): Promise<PaginatedResponseDto<FriendshipResponseDto>> {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.friendshipRepository.findPendingReceived(userId, {
        skip,
        take: limit
      }),
      this.friendshipRepository.countPendingReceived(userId)
    ]);
    return new PaginatedResponseDto(data, total, page, limit);
  }

  async findPendingSent(
    userId: string,
    page: number,
    limit: number
  ): Promise<PaginatedResponseDto<FriendshipResponseDto>> {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.friendshipRepository.findPendingSent(userId, { skip, take: limit }),
      this.friendshipRepository.countPendingSent(userId)
    ]);
    return new PaginatedResponseDto(data, total, page, limit);
  }

  async accept(id: string, userId: string): Promise<FriendshipResponseDto> {
    const friendship = await this.friendshipRepository.findById(id);
    if (!friendship) {
      throw new NotFoundException('Pedido de amizade não encontrado');
    }
    if (friendship.addresseeId !== userId) {
      throw new ForbiddenException(
        'Apenas o destinatário pode aceitar o pedido'
      );
    }
    if (friendship.status !== 'PENDING') {
      throw new ConflictException('Este pedido não está pendente');
    }
    return this.friendshipRepository.updateStatus(id, 'ACCEPTED');
  }

  async reject(id: string, userId: string): Promise<FriendshipResponseDto> {
    const friendship = await this.friendshipRepository.findById(id);
    if (!friendship) {
      throw new NotFoundException('Pedido de amizade não encontrado');
    }
    if (friendship.addresseeId !== userId) {
      throw new ForbiddenException(
        'Apenas o destinatário pode rejeitar o pedido'
      );
    }
    if (friendship.status !== 'PENDING') {
      throw new ConflictException('Este pedido não está pendente');
    }
    return this.friendshipRepository.updateStatus(id, 'REJECTED');
  }

  async delete(id: string, userId: string): Promise<void> {
    const friendship = await this.friendshipRepository.findById(id);
    if (!friendship) {
      throw new NotFoundException('Pedido de amizade não encontrado');
    }
    if (
      friendship.requesterId !== userId &&
      friendship.addresseeId !== userId
    ) {
      throw new ForbiddenException(
        'Você não tem permissão para remover esta amizade'
      );
    }
    return this.friendshipRepository.delete(id);
  }

  areFriends(userIdA: string, userIdB: string): Promise<boolean> {
    return this.friendshipRepository.areFriends(userIdA, userIdB);
  }
}
