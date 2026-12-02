import { Injectable, type ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Request } from 'express';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  getRequest(context: ExecutionContext): Request {
    const request = context.switchToHttp().getRequest<Request>();
    const method = request.method?.toUpperCase();

    // For mutation endpoints (POST, PUT, DELETE, PATCH), the token travels in
    // the body as `token` instead of the Authorization header (test spec).
    // Extract it and place it in the Authorization header so passport-jwt finds it.
    // GET requests with side effects (e.g. /products/:id/delete) still use
    // Authorization: Bearer header — body extraction is intentionally skipped.
    if (method && ['POST', 'PUT', 'DELETE', 'PATCH'].includes(method)) {
      const body = request.body as Record<string, unknown> | undefined;
      if (body && typeof body === 'object' && 'token' in body && body.token) {
        request.headers['authorization'] = `Bearer ${body.token}`;
      }
    }

    return request;
  }
}
