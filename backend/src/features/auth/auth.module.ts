import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';

import { User } from './entities/user.entity.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtStrategy } from './strategies/jwt.strategy.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { JwtSecretGuard } from './guards/jwt-secret.guard.js';
import { RolesGuard } from './guards/roles.guard.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    PassportModule,
    JwtModule.register({
      // Secret is provided per-call via sign() options, not from here.
      // Placeholder value is never used for real signing.
      secret: 'placeholder',
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, JwtAuthGuard, JwtSecretGuard, RolesGuard],
  exports: [AuthService, JwtModule, PassportModule, TypeOrmModule, JwtAuthGuard, JwtSecretGuard, RolesGuard],
})
export class AuthModule {}
