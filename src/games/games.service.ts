import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Prisma } from '../generated/prisma/client';
import { QueryGamesDto } from './dto/query-games.dto';

@Injectable()
export class GamesService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: QueryGamesDto) {
    const {
      seasonYear,
      seasonType,
      week,
      teamId,
      status,
      page = 1,
      limit = 20,
      order = 'asc',
    } = query;

    const where: Prisma.GameWhereInput = {
      seasonYear,
      seasonType,
      week,
      status,
    };

    if (teamId !== undefined) {
      where.OR = [
        { homeTeamId: teamId },
        { awayTeamId: teamId },
      ];
    }

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.game.findMany({
        where,
        skip,
        take: limit,
        include: {
          homeTeam: true,
          awayTeam: true,
        },
        orderBy: [
          { scheduledAt: { sort: order, nulls: 'last' } },
          { id: 'asc' },
        ],
      }),

      this.prisma.game.count({ where }),
    ]);

    return {
      data,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: number) {
    const game = await this.prisma.game.findUnique({
      where: { id },
      include: {
        homeTeam: true,
        awayTeam: true,
      },
    });

    if (!game) {
      throw new NotFoundException('Partido no encontrado');
    }

    return game;
  }

  async findSeasons() {
    return this.prisma.season.findMany({
      orderBy: { year: 'desc' },
      select: { year: true },
    });
  }
}
