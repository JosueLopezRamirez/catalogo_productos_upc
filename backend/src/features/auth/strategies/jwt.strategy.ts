import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import type { Request } from 'express';

import type { JwtPayload } from '../types/auth.types.js';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKeyProvider: (
        _req: Request,
        _rawJwtToken: string,
        done: (err: Error | null, secret: string | undefined) => void,
      ) => {
        const secret = _req.headers['x-jwt-secret'] as string | undefined;
        done(null, secret);
      },
    });
  }

  validate(payload: JwtPayload): JwtPayload {
    return payload;
  }
}
