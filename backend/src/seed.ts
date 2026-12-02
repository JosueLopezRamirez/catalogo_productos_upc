import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { CatalogImportService } from './features/catalog-import/catalog-import.service.js';

const logger = new Logger('Seed');

async function bootstrap() {
  logger.log('Iniciando importación del catálogo…');

  const app = await NestFactory.createApplicationContext(AppModule);
  const importService = app.get(CatalogImportService);

  const result = await importService.importAll();

  const rows: string[] = [];
  rows.push('═══════════════════════════════════════════');
  rows.push('       RESUMEN DE IMPORTACIÓN');
  rows.push('═══════════════════════════════════════════');
  rows.push(` Estado:            ${result.status === 'success' ? '✅ Éxito' : result.status === 'partial' ? '⚠️  Parcial' : '❌ Falló'}`);
  rows.push(` Filas en CSV:      ${result.totalRows}`);
  rows.push(` Procesadas:        ${result.processedRows}`);
  rows.push(` Omitidas:          ${result.skippedRows}`);
  rows.push('───────────────────────────────────────────');
  rows.push(' Categorías:');
  rows.push(`   Nuevas:          ${result.categories.created}`);
  rows.push(`   Existentes:      ${result.categories.existing}`);
  rows.push(' Subcategorías:');
  rows.push(`   Nuevas:          ${result.subcategories.created}`);
  rows.push(`   Existentes:      ${result.subcategories.existing}`);
  rows.push(' Productos:');
  rows.push(`   Nuevos:          ${result.products.created}`);
  rows.push(`   Existentes:      ${result.products.existing}`);
  rows.push(' Usuarios:');
  rows.push(`   Nuevos:          ${result.users.created}`);
  rows.push(`   Existentes:      ${result.users.existing}`);
  rows.push('═══════════════════════════════════════════');

  logger.log(rows.join('\n'));

  if (result.warnings.length > 0) {
    logger.warn(`Advertencias (${result.warnings.length}):`);
    for (const w of result.warnings) {
      logger.warn(`  [${w.row}] ${w.field}: ${w.message} → ${w.fix}`);
    }
  }

  if (result.errors.length > 0) {
    logger.error(`Errores (${result.errors.length}):`);
    for (const e of result.errors) {
      logger.error(`  [${e.row}] ${e.message}`);
    }
  }

  logger.log('Importación completada.');
  await app.close();
}

bootstrap().catch((err) => {
  logger.error('Error fatal durante la importación', (err as Error).stack);
  process.exit(1);
});
