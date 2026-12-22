import {
  IsOptional,
  IsInt,
  IsEnum,
  IsIn,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { SeasonType, GameStatus } from '../../generated/prisma/enums';

export class QueryGamesDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  seasonYear?: number;

  @IsOptional()
  @IsEnum(SeasonType)
  seasonType?: SeasonType;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  week?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  teamId?: number;

  @IsOptional()
  @IsEnum(GameStatus)
  status?: GameStatus;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 20;

  @IsOptional()
  @IsIn(['asc', 'desc'])
  order: 'asc' | 'desc' = 'asc';
}