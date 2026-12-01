import { Injectable, type ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Request } from 'express';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  getRequest(context: ExecutionContext): Request {
    const request = context.switchToHttp().getRequest<Request>();
    const method = request.method?.toUpperCase();

    // For mutation endpoints, extract token from body and place it
    // in Authorization header so passport-jwt can find it.
    if (method && ['POST', 'PUT', 'DELETE', 'PATCH'].includes(method)) {
      const body = request.body as Record<string, unknown> | undefined;
      if (body && typeof body === 'object' && 'token' in body && body.token) {
        request.headers['authorization'] = `Bearer ${body.token}`;
      }
    }

    return request;
  }
}
