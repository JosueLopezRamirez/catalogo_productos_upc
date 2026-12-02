import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';

import { ProductsService } from './products.service.js';
import { Product } from './entities/product.entity.js';
import { Category } from '../categories/entities/category.entity.js';
import { Subcategory } from '../subcategories/entities/subcategory.entity.js';
import type { CreateProductDto } from './dto/create-product.dto.js';

const fakeCategory = { id: 1, code: 'CAT1', createdAt: new Date() } as Category;
const fakeSubcategory = { id: 1, code: 'SUB1', categoryId: 1 } as Subcategory;
const fakeProduct = {
  id: 1, upcCode: '123456789012', description: 'Test product',
  categoryId: 1, subcategoryId: 1,
  dateAdded: new Date(), updatedDate: new Date(),
  addedBy: 'tester', modifiedBy: 'tester',
  category: fakeCategory, subcategory: fakeSubcategory,
} as Product;

function makeDto(overrides: Partial<CreateProductDto> = {}): CreateProductDto {
  return {
    upcCode: '123456789012', description: 'Test product',
    categoryCode: 'CAT1', subCategoryCode: 'SUB1',
    dateAdded: '2024-01-01T00:00:00.000Z', updatedDate: '2024-01-01T00:00:00.000Z',
    addedBy: 'tester', modifiedBy: 'tester',
    ...overrides,
  };
}

describe('ProductsService', () => {
  let service: ProductsService;
  let productFindOne: ReturnType<typeof vi.fn>;
  let productSave: ReturnType<typeof vi.fn>;
  let productCreate: ReturnType<typeof vi.fn>;
  let categoryFindOne: ReturnType<typeof vi.fn>;
  let subcategoryFindOne: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    productFindOne = vi.fn();
    productSave = vi.fn();
    productCreate = vi.fn();
    categoryFindOne = vi.fn();
    subcategoryFindOne = vi.fn();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: getRepositoryToken(Product),
          useValue: {
            findOne: productFindOne,
            find: vi.fn().mockResolvedValue([]),
            create: productCreate,
            save: productSave,
            remove: vi.fn().mockResolvedValue(undefined),
          },
        },
        { provide: getRepositoryToken(Category), useValue: { findOne: categoryFindOne } },
        { provide: getRepositoryToken(Subcategory), useValue: { findOne: subcategoryFindOne } },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
  });

  function stubValidateUpcNotFound() {
    productFindOne.mockResolvedValueOnce(null);
  }

  function stubCategoryFound() {
    categoryFindOne.mockResolvedValueOnce(fakeCategory);
  }

  function stubSubcategoryFound() {
    subcategoryFindOne.mockResolvedValueOnce(fakeSubcategory);
  }

  describe('create', () => {
    it('should reject duplicate UPC', async () => {
      productFindOne.mockResolvedValueOnce({ id: 2, upcCode: 'DUPE001' });

      await expect(service.create(makeDto({ upcCode: 'DUPE001' }))).rejects.toThrow(
        'El código UPC ya existe',
      );
    });

    it('should throw when category does not exist', async () => {
      stubValidateUpcNotFound();
      categoryFindOne.mockResolvedValueOnce(null);

      await expect(service.create(makeDto())).rejects.toThrow('Categoría no encontrada');
    });

    it('should throw when subcategory does not exist', async () => {
      stubValidateUpcNotFound();
      stubCategoryFound();
      subcategoryFindOne.mockResolvedValueOnce(null);

      await expect(service.create(makeDto())).rejects.toThrow('Subcategoría no encontrada');
    });

    it('should throw when subcategory does not belong to category', async () => {
      stubValidateUpcNotFound();
      stubCategoryFound();
      subcategoryFindOne.mockResolvedValueOnce({ id: 2, code: 'SUB1', categoryId: 99 } as Subcategory);

      await expect(service.create(makeDto())).rejects.toThrow(
        'La subcategoría no pertenece a la categoría especificada',
      );
    });

    it('should create a product successfully', async () => {
      stubValidateUpcNotFound();
      stubCategoryFound();
      stubSubcategoryFound();
      productCreate.mockReturnValue(fakeProduct);
      productSave.mockResolvedValue(fakeProduct);
      productFindOne.mockResolvedValueOnce(fakeProduct); // reload after save

      const result = await service.create(makeDto());
      expect(result.upcCode).toBe('123456789012');
    });
  });

  describe('findOne (int32 guard)', () => {
    it('should search by UPC when value exceeds int32 range', async () => {
      productFindOne.mockResolvedValueOnce(fakeProduct);

      await service.findOne('795106933306');
      expect(productFindOne).toHaveBeenCalledWith(
        expect.objectContaining({ where: { upcCode: '795106933306' } }),
      );
    });

    it('should fall back to UPC when ID search returns null', async () => {
      productFindOne.mockResolvedValueOnce(null);
      productFindOne.mockResolvedValueOnce(fakeProduct);

      const result = await service.findOne('123');
      expect(result.upcCode).toBe('123456789012');
    });
  });
});
