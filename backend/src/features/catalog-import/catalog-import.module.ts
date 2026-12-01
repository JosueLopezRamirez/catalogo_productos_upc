import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from '../categories/entities/category.entity.js';
import { Subcategory } from '../subcategories/entities/subcategory.entity.js';
import { Product } from '../products/entities/product.entity.js';
import { User } from '../auth/entities/user.entity.js';
import { CatalogImportService } from './catalog-import.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Category, Subcategory, Product, User]),
  ],
  providers: [CatalogImportService],
  exports: [CatalogImportService],
})
export class CatalogImportModule {}
