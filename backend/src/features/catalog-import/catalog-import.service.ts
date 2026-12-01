import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { parse } from 'csv-parse/sync';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as bcrypt from 'bcrypt';

import { Category } from '../categories/entities/category.entity.js';
import { Subcategory } from '../subcategories/entities/subcategory.entity.js';
import { Product } from '../products/entities/product.entity.js';
import { User, UserRole } from '../auth/entities/user.entity.js';
import {
  type CsvRow,
  type ImportError,
  type ImportWarning,
  type ImportSummary,
  type NormalizedRow,
} from './types.js';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const CSV_PATH = join(__dirname, '..', '..', '..', '..', 'data', 'productos.csv');

@Injectable()
export class CatalogImportService {
  private warnings: ImportWarning[] = [];
  private errors: ImportError[] = [];

  constructor(
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
    @InjectRepository(Subcategory)
    private readonly subcategoryRepo: Repository<Subcategory>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async importAll(): Promise<ImportSummary> {
    this.warnings = [];
    this.errors = [];

    const csvContent = readFileSync(CSV_PATH, 'utf-8');
    const rows: CsvRow[] = parse(csvContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      relax_column_count: true,
    });

    // Phase 0: Normalize and validate all rows, collect unique codes
    const normalizedRows: NormalizedRow[] = [];
    const categoryCodes = new Set<string>();
    const subcategoryCodes = new Set<string>();
    let phase0Skipped = 0;

    for (const row of rows) {
      const rowLabel = `ID ${row.Id}`;
      let catCode = this.resolveCategoryCode(row, rowLabel);
      const subCatCode = this.resolveSubcategoryCode(row, rowLabel, catCode);

      // If subcategory prefix disagrees with resolved category, trust the subcategory
      if (catCode && subCatCode) {
        const subPrefix = subCatCode.split('-')[0];
        if (catCode !== subPrefix) {
          catCode = subPrefix;
        }
      }

      // Resolve and clean UPC
      const upcResult = this.resolveUpc(row, rowLabel);
      if (upcResult === null) {
        phase0Skipped++;
        continue;
      }

      // Parse dates
      let dateAdded: Date;
      let updatedDate: Date;
      try {
        dateAdded = this.parseDate(row.DateAdded);
        updatedDate = this.parseDate(row.UpdatedDate);
      } catch {
        this.warnings.push({
          row: rowLabel,
          field: 'DateAdded/UpdatedDate',
          message: 'Formato de fecha inválido. Se usa fecha actual.',
          fix: 'Fecha actual',
        });
        dateAdded = new Date();
        updatedDate = new Date();
      }

      const description = (row.UpcDescription || '').trim();

      if (!catCode || !subCatCode) {
        this.errors.push({
          row: rowLabel,
          message: `Faltan categoría ("${catCode}") o subcategoría ("${subCatCode}"). Fila omitida.`,
        });
        phase0Skipped++;
        continue;
      }

      if (!description) {
        this.warnings.push({
          row: rowLabel,
          field: 'UpcDescription',
          message: 'Descripción vacía.',
          fix: 'Se importa con descripción vacía.',
        });
      }

      categoryCodes.add(catCode);
      subcategoryCodes.add(subCatCode);

      normalizedRows.push({
        row,
        rowLabel,
        catCode,
        subCatCode,
        upcCleaned: upcResult,
        description,
        dateAdded,
        updatedDate,
      });
    }

    // Phase 1: Bulk-create categories and subcategories (unique codes)
    const catStats = await this.upsertCategories([...categoryCodes]);
    const subcatStats = await this.upsertSubcategories([...subcategoryCodes]);

    // Phase 2: Import products
    let productsCreated = 0;
    let productsExisting = 0;
    let productsSkipped = 0;
    const seenUpcs = new Map<string, string>(); // upc → rowLabel for dup detection

    for (const n of normalizedRows) {
      const category = await this.categoryRepo.findOne({ where: { code: n.catCode } });
      const subcategory = await this.subcategoryRepo.findOne({ where: { code: n.subCatCode } });

      if (!category || !subcategory) {
        this.errors.push({
          row: n.rowLabel,
          message: `No se encontró categoría "${n.catCode}" o subcategoría "${n.subCatCode}".`,
        });
        productsSkipped++;
        continue;
      }

      // Check for duplicate UPC
      if (seenUpcs.has(n.upcCleaned)) {
        this.warnings.push({
          row: n.rowLabel,
          field: 'UpcCode',
          message: `UPC duplicado. Ya fue procesado en fila ${seenUpcs.get(n.upcCleaned)}. Se actualiza el existente.`,
          fix: 'Se sobrescribe el producto existente con los datos de esta fila.',
        });
      }
      seenUpcs.set(n.upcCleaned, n.rowLabel);

      // Warn if UpdatedDate is before DateAdded
      if (n.updatedDate < n.dateAdded) {
        this.warnings.push({
          row: n.rowLabel,
          field: 'UpdatedDate',
          message: `UpdatedDate (${n.updatedDate.toISOString()}) es anterior a DateAdded (${n.dateAdded.toISOString()}).`,
          fix: 'Se mantienen las fechas tal cual — posible error en datos origen.',
        });
      }

      let product = await this.productRepo.findOne({ where: { upcCode: n.upcCleaned } });
      if (product) {
        product.description = n.description || product.description;
        product.categoryId = category.id;
        product.subcategoryId = subcategory.id;
        product.dateAdded = n.dateAdded;
        product.updatedDate = n.updatedDate;
        product.addedBy = n.row.AddedBy || product.addedBy;
        product.modifiedBy = n.row.ModifiedBy || product.modifiedBy;
        await this.productRepo.save(product);
        productsExisting++;
      } else {
        product = this.productRepo.create({
          upcCode: n.upcCleaned,
          description: n.description || '(sin descripción)',
          categoryId: category.id,
          subcategoryId: subcategory.id,
          dateAdded: n.dateAdded,
          updatedDate: n.updatedDate,
          addedBy: n.row.AddedBy || 'sistema',
          modifiedBy: n.row.ModifiedBy || 'sistema',
        });
        await this.productRepo.save(product);
        productsCreated++;
      }
    }

    // Phase 3: Seed users
    const userStats = await this.seedUsers();

    const totalSkipped = phase0Skipped + productsSkipped;

    return {
      status: this.errors.length > 0 ? 'partial' : 'success',
      categories: catStats,
      subcategories: subcatStats,
      products: { created: productsCreated, existing: productsExisting },
      users: userStats,
      warnings: this.warnings,
      errors: this.errors,
      totalRows: rows.length,
      processedRows: normalizedRows.length - productsSkipped,
      skippedRows: totalSkipped,
    };
  }

  // ── UPC resolution ──

  private resolveUpc(row: CsvRow, rowLabel: string): string | null {
    const raw = (row.UpcCode || '').trim();
    let upc = raw;

    // Scientific notation (e.g., 4.24E+11)
    if (/^\d+\.\d+E\+\d+$/i.test(upc)) {
      this.errors.push({
        row: rowLabel,
        message: `UPC en notación científica "${raw}" — probable corrupción de Excel. Fila omitida.`,
      });
      return null;
    }

    // Remove whitespace
    upc = upc.replace(/\s/g, '');

    // Letter O → 0 (e.g., 32871O122691)
    if (/[oO]/.test(upc)) {
      upc = upc.replace(/[oO]/g, '0');
      this.warnings.push({
        row: rowLabel,
        field: 'UpcCode',
        message: `UPC contiene letra "O" — convertida a "0".`,
        fix: `UpcCode ← "${upc}"`,
      });
    }

    // Must be all digits after cleaning
    if (!/^\d+$/.test(upc)) {
      this.errors.push({
        row: rowLabel,
        message: `UPC "${raw}" contiene caracteres no numéricos — posible corrupción por coma sin escapar. Fila omitida.`,
      });
      return null;
    }

    // 11-digit UPC → pad with leading zero
    if (upc.length === 11) {
      upc = '0' + upc;
      this.warnings.push({
        row: rowLabel,
        field: 'UpcCode',
        message: `UPC de 11 dígitos "${raw}" — se agregó cero al inicio.`,
        fix: `UpcCode ← "${upc}"`,
      });
    }

    // Length validation
    if (upc.length < 12 || upc.length > 14) {
      this.errors.push({
        row: rowLabel,
        message: `UPC "${upc}" tiene ${upc.length} dígitos (esperado 12-14). Fila omitida.`,
      });
      return null;
    }

    return upc;
  }

  // ── Category/Subcategory code resolution ──

  private resolveCategoryCode(row: CsvRow, rowLabel: string): string {
    let catCode = (row.CategoryCode || '').trim().toUpperCase();

    // Row 86: Empty CategoryCode — infer from subcategory prefix
    if (!catCode) {
      const subRaw = (row.SubCategoryCode || '').trim().toUpperCase();
      const prefix = subRaw.split('-')[0];
      if (prefix) {
        catCode = prefix;
        this.warnings.push({
          row: rowLabel,
          field: 'CategoryCode',
          message: 'CategoryCode vacío, inferido desde SubCategoryCode.',
          fix: `CategoryCode ← "${catCode}"`,
        });
      }
    }

    // Detect normalization (only warn if original was non-empty and differs after trimming)
    const origCat = (row.CategoryCode || '').trim();
    if (origCat && origCat !== catCode && catCode) {
      this.warnings.push({
        row: rowLabel,
        field: 'CategoryCode',
        message: `Código "${row.CategoryCode}" normalizado a mayúsculas.`,
        fix: `CategoryCode ← "${catCode}"`,
      });
    }

    return catCode;
  }

  private resolveSubcategoryCode(row: CsvRow, rowLabel: string, catCode: string): string {
    let subCatCode = (row.SubCategoryCode || '').trim().toUpperCase();

    // Row 91: Empty SubCategoryCode — assign "others"
    if (catCode && !subCatCode) {
      subCatCode = `${catCode}-OTR`;
      this.warnings.push({
        row: rowLabel,
        field: 'SubCategoryCode',
        message: 'SubCategoryCode vacío, asignado código "otros".',
        fix: `SubCategoryCode ← "${subCatCode}"`,
      });
    }

    // Detect normalization (only warn if original was non-empty and different)
    const origSubCat = (row.SubCategoryCode || '').trim();
    if (origSubCat && origSubCat.toUpperCase() !== subCatCode && subCatCode) {
      this.warnings.push({
        row: rowLabel,
        field: 'SubCategoryCode',
        message: `Código "${row.SubCategoryCode}" normalizado a mayúsculas.`,
        fix: `SubCategoryCode ← "${subCatCode}"`,
      });
    }

    // Row 81: Category/Subcategory mismatch — trust subcategory prefix
    if (catCode && subCatCode) {
      const subPrefix = subCatCode.split('-')[0];
      if (catCode !== subPrefix) {
        this.warnings.push({
          row: rowLabel,
          field: 'CategoryCode',
          message: `Categoría "${catCode}" no coincide con prefijo de subcategoría "${subCatCode}". Se corrige según subcategoría.`,
          fix: `CategoryCode ← "${subPrefix}"`,
        });
      }
    }

    return subCatCode;
  }

  // ── Upsert helpers ──

  private async upsertCategories(codes: string[]): Promise<{ created: number; existing: number }> {
    let created = 0;
    let existing = 0;
    for (const code of codes) {
      const found = await this.categoryRepo.findOne({ where: { code } });
      if (found) {
        existing++;
      } else {
        await this.categoryRepo.save(this.categoryRepo.create({ code }));
        created++;
      }
    }
    return { created, existing };
  }

  private async upsertSubcategories(codes: string[]): Promise<{ created: number; existing: number }> {
    let created = 0;
    let existing = 0;
    for (const code of codes) {
      const found = await this.subcategoryRepo.findOne({ where: { code } });
      if (found) {
        existing++;
      } else {
        // Derive category from subcategory code prefix
        const catCode = code.split('-')[0];
        const category = await this.categoryRepo.findOne({ where: { code: catCode } });
        if (category) {
          await this.subcategoryRepo.save(
            this.subcategoryRepo.create({ code, categoryId: category.id }),
          );
          created++;
        } else {
          this.errors.push({
            row: 'N/A',
            message: `No se encontró categoría "${catCode}" para subcategoría "${code}".`,
          });
        }
      }
    }
    return { created, existing };
  }

  private async seedUsers(): Promise<{ created: number; existing: number }> {
    const saltRounds = 10;
    const adminHash = await bcrypt.hash('admin123', saltRounds);
    const managerHash = await bcrypt.hash('manager123', saltRounds);
    let created = 0;
    let existing = 0;

    let user = await this.userRepo.findOne({ where: { email: 'admin@prueba.local' } });
    if (user) {
      user.password = adminHash;
      user.role = UserRole.ADMIN;
      await this.userRepo.save(user);
      existing++;
    } else {
      await this.userRepo.save(
        this.userRepo.create({ email: 'admin@prueba.local', password: adminHash, role: UserRole.ADMIN }),
      );
      created++;
    }

    user = await this.userRepo.findOne({ where: { email: 'manager@prueba.local' } });
    if (user) {
      user.password = managerHash;
      user.role = UserRole.MANAGER;
      await this.userRepo.save(user);
      existing++;
    } else {
      await this.userRepo.save(
        this.userRepo.create({ email: 'manager@prueba.local', password: managerHash, role: UserRole.MANAGER }),
      );
      created++;
    }

    return { created, existing };
  }

  // ── Date parsing ──

  private parseDate(input: string): Date {
    if (!input || input.trim() === '') {
      return new Date();
    }

    const isoDate = new Date(input);
    if (!isNaN(isoDate.getTime())) {
      return isoDate;
    }

    const match = input.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{2})$/);
    if (match) {
      const [, day, month, year, hour, minute] = match;
      return new Date(+year, +month - 1, +day, +hour, +minute);
    }

    throw new Error(`Invalid date format: "${input}"`);
  }
}
