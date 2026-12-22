import {
  Controller,
  Get,
  Param,
  Query,
  ParseIntPipe,
} from '@nestjs/common';

import { GamesService } from './games.service';
import { QueryGamesDto } from './dto/query-games.dto';

@Controller('games')
export class GamesController {
  constructor(
    private readonly gamesService: GamesService,
  ) {}

  @Get()
  findAll(@Query() query: QueryGamesDto) {
    return this.gamesService.findAll(query);
  }

  @Get('seasons')
  findSeasons() {
    return this.gamesService.findSeasons();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.gamesService.findOne(id);
  }
}