import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findOne(username: string) {
    return this.prisma.user.findUnique({ where: { username } });
  }

  async create(username: string, hashedPassword: string) {
    return this.prisma.user.create({
      data: { username, password: hashedPassword },
    });
  }
  async getMyProfile(userId: number) {
  const user = await this.prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      username: true,
      role: true,
      reviews: {
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          rating: true,
          comment: true,
          createdAt: true,
          team: true,
        },
      },
      favorites: {
        orderBy: { id: 'desc' },
        select: {
          team: true,
        },
      },
    },
  });

  if (!user) {
    throw new NotFoundException('Usuario no encontrado');
  }

  const reviewCount = user.reviews.length;

  const averageRating = reviewCount
    ? user.reviews.reduce((sum, review) => sum + review.rating, 0)
      / reviewCount
    : null;

  return {
    id: user.id,
    username: user.username,
    role: user.role,
    stats: {
      reviewCount,
      favoriteCount: user.favorites.length,
      averageRating,
    },
    reviews: user.reviews,
    favorites: user.favorites.map(favorite => favorite.team),
  };
}
}
