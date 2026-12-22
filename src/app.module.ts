import { Module } from '@nestjs/common';
import { TeamsModule } from './teams/teams.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ReviewsModule } from './reviews/reviews.module';
import { FavoritesModule } from './favorites/favorites.module';
import { GamesModule } from './games/games.module';

@Module({
  imports: [TeamsModule, AuthModule, UsersModule, ReviewsModule, FavoritesModule, GamesModule]
})
export class AppModule {}
