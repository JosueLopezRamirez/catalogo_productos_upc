import { Controller, Get, Param, UseGuards } from '@nestjs/common';

import { CategoriesService } from './categories.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { JwtSecretGuard } from '../auth/guards/jwt-secret.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from '../auth/entities/user.entity.js';

@Controller('categories')
@UseGuards(JwtAuthGuard, JwtSecretGuard, RolesGuard)
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  findAll() {
    return this.categoriesService.findAll();
  }

  @Get(':categoryCode/subcategories')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  findSubcategories(@Param('categoryCode') categoryCode: string) {
    return this.categoriesService.findSubcategories(categoryCode);
  }
}
