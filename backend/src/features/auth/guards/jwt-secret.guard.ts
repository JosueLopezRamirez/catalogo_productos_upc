import { Injectable, type CanActivate, type ExecutionContext, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';

@Injectable()
export class JwtSecretGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const secret = request.headers['x-jwt-secret'];

    if (!secret) {
      throw new UnauthorizedException('Falta el encabezado X-Jwt-Secret');
    }

    return true;
  }
}
