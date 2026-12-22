import {
  Controller,
  Get,
  UseGuards,
  Request,
} from '@nestjs/common';

import { UsersService } from './users.service';
import { AuthGuard } from '../auth/auth.guard';

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
  ) {}

  @UseGuards(AuthGuard)
  @Get('me')
  getMyProfile(@Request() req: any) {
    return this.usersService.getMyProfile(req.user.sub);
  }
}