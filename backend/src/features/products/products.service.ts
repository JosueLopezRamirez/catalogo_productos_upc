import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Product } from './entities/product.entity.js';
import { Category } from '../categories/entities/category.entity.js';
import { Subcategory } from '../subcategories/entities/subcategory.entity.js';
import type { CreateProductDto } from './dto/create-product.dto.js';
import type { UpdateProductDto } from './dto/update-product.dto.js';
import type { ProductResponse } from './types/product.types.js';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
    @InjectRepository(Subcategory)
    private readonly subcategoryRepo: Repository<Subcategory>,
  ) {}

  async findAll(): Promise<ProductResponse[]> {
    const products = await this.productRepo.find({
      relations: { category: true, subcategory: true },
      order: { id: 'ASC' },
    });

    return products.map((p) => this.toResponse(p));
  }

  async findOne(idOrUpc: string): Promise<ProductResponse> {
    const product = await this.findProductByIdOrUpc(idOrUpc);
    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }
    return this.toResponse(product);
  }

  async create(dto: CreateProductDto): Promise<ProductResponse> {
    await this.validateDto(dto);

    const category = await this.categoryRepo.findOne({ where: { code: dto.categoryCode } });
    if (!category) {
      throw new NotFoundException('Categoría no encontrada');
    }

    const subcategory = await this.subcategoryRepo.findOne({ where: { code: dto.subCategoryCode } });
    if (!subcategory) {
      throw new NotFoundException('Subcategoría no encontrada');
    }

    if (subcategory.categoryId !== category.id) {
      throw new BadRequestException('La subcategoría no pertenece a la categoría especificada');
    }

    const product = this.productRepo.create({
      upcCode: dto.upcCode,
      description: dto.description,
      categoryId: category.id,
      subcategoryId: subcategory.id,
      dateAdded: new Date(dto.dateAdded),
      updatedDate: new Date(dto.updatedDate),
      addedBy: dto.addedBy,
      modifiedBy: dto.modifiedBy,
    });

    const saved = await this.productRepo.save(product);
    // Reload with relations so category/subcategory codes are available
    const reloaded = await this.productRepo.findOne({
      where: { id: saved.id },
      relations: { category: true, subcategory: true },
    });
    return this.toResponse(reloaded!);
  }

  async update(idOrUpc: string, dto: UpdateProductDto): Promise<ProductResponse> {
    const product = await this.findProductByIdOrUpc(idOrUpc);
    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }

    // Validate UPC uniqueness if it's being changed
    if (dto.upcCode && dto.upcCode !== product.upcCode) {
      const existing = await this.productRepo.findOne({ where: { upcCode: dto.upcCode } });
      if (existing) {
        throw new BadRequestException('El código UPC ya existe');
      }
    }

    let category: Category | null = product.category as Category;
    let subcategory: Subcategory | null = product.subcategory as Subcategory;

    if (dto.categoryCode) {
      category = await this.categoryRepo.findOne({ where: { code: dto.categoryCode } });
      if (!category) {
        throw new NotFoundException('Categoría no encontrada');
      }
      product.categoryId = category.id;
    }

    if (dto.subCategoryCode) {
      subcategory = await this.subcategoryRepo.findOne({ where: { code: dto.subCategoryCode } });
      if (!subcategory) {
        throw new NotFoundException('Subcategoría no encontrada');
      }
      product.subcategoryId = subcategory.id;
    }

    // Validate subcategory belongs to category
    if (category && subcategory && subcategory.categoryId !== category.id) {
      throw new BadRequestException('La subcategoría no pertenece a la categoría especificada');
    }

    if (dto.upcCode) product.upcCode = dto.upcCode;
    if (dto.description) product.description = dto.description;
    if (dto.dateAdded) product.dateAdded = new Date(dto.dateAdded);
    if (dto.updatedDate) product.updatedDate = new Date(dto.updatedDate);
    if (dto.addedBy) product.addedBy = dto.addedBy;
    if (dto.modifiedBy) product.modifiedBy = dto.modifiedBy;

    const saved = await this.productRepo.save(product);
    // Reload with relations so category/subcategory codes are available
    const reloaded = await this.productRepo.findOne({
      where: { id: saved.id },
      relations: { category: true, subcategory: true },
    });
    return this.toResponse(reloaded!);
  }

  async remove(idOrUpc: string): Promise<void> {
    const product = await this.findProductByIdOrUpc(idOrUpc);
    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }
    await this.productRepo.remove(product);
  }

  // ── Private helpers ──

  private async findProductByIdOrUpc(idOrUpc: string): Promise<Product | null> {
    const numericId = Number(idOrUpc);
    // Only treat as numeric ID if it fits in int32 range (avoid pg_strtoint32_safe overflow)
    if (!Number.isNaN(numericId) && numericId <= 2147483647) {
      const byId = await this.productRepo.findOne({
        where: { id: numericId },
        relations: { category: true, subcategory: true },
      });
      if (byId) return byId;
    }
    return this.productRepo.findOne({
      where: { upcCode: idOrUpc },
      relations: { category: true, subcategory: true },
    });
  }

  private async validateDto(dto: CreateProductDto): Promise<void> {
    if (!dto.upcCode) {
      throw new BadRequestException('El código UPC es requerido');
    }
    if (!dto.description) {
      throw new BadRequestException('La descripción es requerida');
    }
    if (!dto.categoryCode) {
      throw new BadRequestException('El código de categoría es requerido');
    }
    if (!dto.subCategoryCode) {
      throw new BadRequestException('El código de subcategoría es requerido');
    }

    const existing = await this.productRepo.findOne({ where: { upcCode: dto.upcCode } });
    if (existing) {
      throw new BadRequestException('El código UPC ya existe');
    }
  }

  private toResponse(product: Product): ProductResponse {
    const category = product.category as Category | undefined;
    const subcategory = product.subcategory as Subcategory | undefined;

    return {
      id: product.id,
      upcCode: product.upcCode,
      description: product.description,
      categoryCode: category?.code ?? '',
      subCategoryCode: subcategory?.code ?? '',
      dateAdded:
        product.dateAdded instanceof Date ? product.dateAdded.toISOString() : String(product.dateAdded),
      updatedDate:
        product.updatedDate instanceof Date
          ? product.updatedDate.toISOString()
          : String(product.updatedDate),
      addedBy: product.addedBy,
      modifiedBy: product.modifiedBy,
    };
  }
}
