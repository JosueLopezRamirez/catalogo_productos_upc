import { Module } from '@nestjs/common';
import { DatabaseModule } from './shared/database/database.module.js';
import { CategoriesModule } from './features/categories/categories.module.js';
import { SubcategoriesModule } from './features/subcategories/subcategories.module.js';
import { ProductsModule } from './features/products/products.module.js';
import { AuthModule } from './features/auth/auth.module.js';
import { CatalogImportModule } from './features/catalog-import/catalog-import.module.js';
import { HealthModule } from './features/health/health.module.js';

@Module({
  imports: [
    DatabaseModule,
    CategoriesModule,
    SubcategoriesModule,
    ProductsModule,
    AuthModule,
    CatalogImportModule,
    HealthModule,
  ],
})
export class AppModule {}
