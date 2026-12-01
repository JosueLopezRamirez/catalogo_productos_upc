import { describe, it, expect, vi, beforeEach } from 'vitest';
import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';

import { AuthService } from './auth.service.js';
import { User, UserRole } from './entities/user.entity.js';

vi.mock('bcrypt', () => ({
  compare: vi.fn(),
}));

type MockUser = Pick<User, 'id' | 'email' | 'password' | 'role'>;

describe('AuthService', () => {
  let service: AuthService;
  let jwtService: JwtService;
  let findOneMock: ReturnType<typeof vi.fn>;
  const mockUser: MockUser = {
    id: 1,
    email: 'admin@test.com',
    password: '$2b$10$hashedpasswordvaluehere',
    role: UserRole.ADMIN,
  };
  const secret = 'test-jwt-secret';

  beforeEach(async () => {
    findOneMock = vi.fn();

    const mockJwtService = {
      sign: vi.fn().mockReturnValue('mocked-jwt-token'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(User), useValue: { findOne: findOneMock } },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jwtService = module.get<JwtService>(JwtService);
  });

  describe('login', () => {
    it('should return token for valid credentials', async () => {
      findOneMock.mockResolvedValue(mockUser);
      vi.mocked(bcrypt.compare).mockResolvedValue(true as never);

      const result = await service.login(mockUser.email, 'correct-password', secret);

      expect(result).toEqual({ accessToken: 'mocked-jwt-token' });
      expect(jwtService.sign).toHaveBeenCalledWith(
        { sub: mockUser.id, email: mockUser.email, role: mockUser.role },
        { secret },
      );
    });

    it('should throw UnauthorizedException for invalid password', async () => {
      findOneMock.mockResolvedValue(mockUser);
      vi.mocked(bcrypt.compare).mockResolvedValue(false as never);

      await expect(service.login(mockUser.email, 'wrong-password', secret)).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(service.login(mockUser.email, 'wrong-password', secret)).rejects.toThrow(
        'Credenciales inválidas',
      );
    });

    it('should throw UnauthorizedException for non-existent user', async () => {
      findOneMock.mockResolvedValue(null);

      await expect(service.login('ghost@test.com', 'any-password', secret)).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(service.login('ghost@test.com', 'any-password', secret)).rejects.toThrow(
        'Credenciales inválidas',
      );
    });

    it('should throw UnauthorizedException when X-Jwt-Secret is missing', async () => {
      await expect(service.login(mockUser.email, 'pass', '')).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(service.login(mockUser.email, 'pass', '')).rejects.toThrow(
        'Falta el encabezado X-Jwt-Secret',
      );
    });
  });
});
