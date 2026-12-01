import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ProductsService } from './products.service.js';
import { Product } from './entities/product.entity.js';
import { Category } from '../categories/entities/category.entity.js';
import { Subcategory } from '../subcategories/entities/subcategory.entity.js';
import type { CreateProductDto } from './dto/create-product.dto.js';

function makeDto(overrides: Partial<CreateProductDto> = {}): CreateProductDto {
  return {
    upcCode: '123456789012',
    description: 'Test product',
    categoryCode: 'CAT1',
    subCategoryCode: 'SUB1',
    dateAdded: '2024-01-01T00:00:00.000Z',
    updatedDate: '2024-01-01T00:00:00.000Z',
    addedBy: 'tester',
    modifiedBy: 'tester',
    token: 'fake-token',
    ...overrides,
  };
}

type MockRepo<T = any> = Partial<Record<keyof Repository<T>, ReturnType<typeof vi.fn>>>;

describe('ProductsService', () => {
  let service: ProductsService;
  let productRepo: MockRepo<Product>;
  let categoryRepo: MockRepo<Category>;
  let subcategoryRepo: MockRepo<Subcategory>;

  beforeEach(async () => {
    productRepo = {
      findOne: vi.fn(),
      find: vi.fn(),
      create: vi.fn(),
      save: vi.fn(),
      remove: vi.fn(),
    };
    categoryRepo = {
      findOne: vi.fn(),
    };
    subcategoryRepo = {
      findOne: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: getRepositoryToken(Product), useValue: productRepo },
        { provide: getRepositoryToken(Category), useValue: categoryRepo },
        { provide: getRepositoryToken(Subcategory), useValue: subcategoryRepo },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
  });

  describe('create validation', () => {
    it('should reject empty UPC', async () => {
      const dto = makeDto({ upcCode: '' });
      await expect(service.create(dto)).rejects.toThrow(BadRequestException);
      await expect(service.create(dto)).rejects.toThrow('El código UPC es requerido');
    });

    it('should reject empty description', async () => {
      const dto = makeDto({ description: '' });
      await expect(service.create(dto)).rejects.toThrow(BadRequestException);
      await expect(service.create(dto)).rejects.toThrow('La descripción es requerida');
    });

    it('should reject empty categoryCode', async () => {
      const dto = makeDto({ categoryCode: '' });
      await expect(service.create(dto)).rejects.toThrow(BadRequestException);
      await expect(service.create(dto)).rejects.toThrow('El código de categoría es requerido');
    });

    it('should reject empty subCategoryCode', async () => {
      const dto = makeDto({ subCategoryCode: '' });
      await expect(service.create(dto)).rejects.toThrow(BadRequestException);
      await expect(service.create(dto)).rejects.toThrow('El código de subcategoría es requerido');
    });

    it('should reject duplicate UPC', async () => {
      const dto = makeDto({ upcCode: 'DUPE001' });
      // The validateDto method calls findOne to check UPC uniqueness
      (productRepo.findOne as ReturnType<typeof vi.fn>).mockResolvedValue({ id: 1, upcCode: 'DUPE001' });

      await expect(service.create(dto)).rejects.toThrow(BadRequestException);
      await expect(service.create(dto)).rejects.toThrow('El código UPC ya existe');
    });
  });
});
