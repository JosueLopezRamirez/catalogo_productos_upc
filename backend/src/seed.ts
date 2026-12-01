import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { CatalogImportService } from './features/catalog-import/catalog-import.service.js';

async function bootstrap() {
  console.log('🚀 Iniciando importación del catálogo...\n');

  const app = await NestFactory.createApplicationContext(AppModule);
  const importService = app.get(CatalogImportService);

  const result = await importService.importAll();

  // ── Spanish-language summary ──
  console.log('═══════════════════════════════════════════');
  console.log('       RESUMEN DE IMPORTACIÓN');
  console.log('═══════════════════════════════════════════');
  console.log(` Estado:            ${result.status === 'success' ? '✅ Éxito' : result.status === 'partial' ? '⚠️  Parcial' : '❌ Falló'}`);
  console.log(` Filas en CSV:      ${result.totalRows}`);
  console.log(` Procesadas:        ${result.processedRows}`);
  console.log(` Omitidas:          ${result.skippedRows}`);
  console.log('───────────────────────────────────────────');
  console.log(' Categorías:');
  console.log(`   Nuevas:          ${result.categories.created}`);
  console.log(`   Existentes:      ${result.categories.existing}`);
  console.log(' Subcategorías:');
  console.log(`   Nuevas:          ${result.subcategories.created}`);
  console.log(`   Existentes:      ${result.subcategories.existing}`);
  console.log(' Productos:');
  console.log(`   Nuevos:          ${result.products.created}`);
  console.log(`   Existentes:      ${result.products.existing}`);
  console.log(' Usuarios:');
  console.log(`   Nuevos:          ${result.users.created}`);
  console.log(`   Existentes:      ${result.users.existing}`);
  console.log('═══════════════════════════════════════════');

  if (result.warnings.length > 0) {
    console.log(`\n⚠️  Advertencias (${result.warnings.length}):`);
    for (const w of result.warnings) {
      console.log(`   [${w.row}] ${w.field}: ${w.message} → ${w.fix}`);
    }
  }

  if (result.errors.length > 0) {
    console.log(`\n❌ Errores (${result.errors.length}):`);
    for (const e of result.errors) {
      console.log(`   [${e.row}] ${e.message}`);
    }
  }

  console.log('\n✅ Importación completada.');
  await app.close();
}

bootstrap().catch((err) => {
  console.error('❌ Error fatal durante la importación:', err);
  process.exit(1);
});
