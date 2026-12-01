import { Controller, Get, Headers, Query } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import type { LoginDto } from './dto/login.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('login')
  async login(
    @Query('username') username: LoginDto['username'],
    @Query('password') password: LoginDto['password'],
    @Headers('x-jwt-secret') secret: string,
  ) {
    return this.authService.login(username, password, secret);
  }
}
