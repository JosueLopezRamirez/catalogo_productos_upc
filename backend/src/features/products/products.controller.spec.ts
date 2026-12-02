import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { UserRole } from '../auth/entities/user.entity.js';
import { ROLES_KEY } from '../auth/decorators/roles.decorator.js';

function createMockContext(user?: { role: string }): ExecutionContext {
  const handler = vi.fn();
  const cls = vi.fn();

  const mockContext = {
    getClass: () => cls,
    getHandler: () => handler,
    switchToHttp: () => ({
      getRequest: () => (user ? { user } : {}),
    }),
  } as unknown as ExecutionContext;

  return mockContext;
}

describe('RolesGuard (role-based access)', () => {
  let reflector: Reflector;
  let guard: RolesGuard;

  beforeEach(() => {
    reflector = { getAllAndOverride: vi.fn() } as unknown as Reflector;
    guard = new RolesGuard(reflector);
  });

  it('should allow admin to create product (admin role required)', () => {
    vi.mocked(reflector.getAllAndOverride).mockReturnValue([UserRole.ADMIN]);
    const ctx = createMockContext({ role: UserRole.ADMIN });
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('should deny manager from creating product (only admin required)', () => {
    vi.mocked(reflector.getAllAndOverride).mockReturnValue([UserRole.ADMIN]);
    const ctx = createMockContext({ role: UserRole.MANAGER });
    expect(guard.canActivate(ctx)).toBe(false);
  });

  it('should allow both admin and manager to list products', () => {
    vi.mocked(reflector.getAllAndOverride).mockReturnValue([UserRole.ADMIN, UserRole.MANAGER]);

    const adminCtx = createMockContext({ role: UserRole.ADMIN });
    expect(guard.canActivate(adminCtx)).toBe(true);

    const managerCtx = createMockContext({ role: UserRole.MANAGER });
    expect(guard.canActivate(managerCtx)).toBe(true);
  });

  it('should allow access when no roles are required', () => {
    vi.mocked(reflector.getAllAndOverride).mockReturnValue(undefined);
    const ctx = createMockContext();
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('should deny access when user has no role set', () => {
    vi.mocked(reflector.getAllAndOverride).mockReturnValue([UserRole.ADMIN]);
    const ctx = createMockContext(); // no user
    expect(guard.canActivate(ctx)).toBe(false);
  });
});
