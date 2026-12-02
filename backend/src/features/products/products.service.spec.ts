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
  let productFind: ReturnType<typeof vi.fn>;
  let productSave: ReturnType<typeof vi.fn>;
  let productCreate: ReturnType<typeof vi.fn>;
  let productRemove: ReturnType<typeof vi.fn>;
  let categoryFindOne: ReturnType<typeof vi.fn>;
  let subcategoryFindOne: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    productFindOne = vi.fn();
    productFind = vi.fn().mockResolvedValue([]);
    productSave = vi.fn();
    productCreate = vi.fn();
    productRemove = vi.fn().mockResolvedValue(undefined);
    categoryFindOne = vi.fn();
    subcategoryFindOne = vi.fn();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: getRepositoryToken(Product),
          useValue: {
            findOne: productFindOne,
            find: productFind,
            create: productCreate,
            save: productSave,
            remove: productRemove,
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

    it('should throw NotFoundException when product is not found', async () => {
      productFindOne.mockResolvedValue(null);

      await expect(service.findOne('123')).rejects.toThrow('Producto no encontrado');
      await expect(service.findOne('123')).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('findAll', () => {
    it('should return an empty array when find returns []', async () => {
      productFind.mockResolvedValue([]);

      const result = await service.findAll();
      expect(result).toEqual([]);
    });

    it('should map products to responses with category and subcategory codes', async () => {
      productFind.mockResolvedValue([fakeProduct]);

      const result = await service.findAll();
      expect(result).toHaveLength(1);
      expect(result[0]).toMatchObject({
        upcCode: '123456789012',
        categoryCode: 'CAT1',
        subCategoryCode: 'SUB1',
      });
    });

    it('should format dates as ISO 8601 strings via toResponse', async () => {
      productFind.mockResolvedValue([fakeProduct]);

      const result = await service.findAll();
      expect(result[0].dateAdded).toBe(fakeProduct.dateAdded.toISOString());
      expect(result[0].updatedDate).toBe(fakeProduct.updatedDate.toISOString());
    });

    it('should default category and subcategory codes when relations are missing', async () => {
      const withoutRelations = {
        ...fakeProduct,
        category: undefined,
        subcategory: undefined,
      } as unknown as Product;
      productFind.mockResolvedValue([withoutRelations]);

      const result = await service.findAll();
      expect(result[0].categoryCode).toBe('');
      expect(result[0].subCategoryCode).toBe('');
    });
  });

  describe('update', () => {
    it('should throw NotFoundException when product is not found', async () => {
      productFindOne.mockResolvedValue(null);

      await expect(service.update('1', {})).rejects.toThrow('Producto no encontrado');
      await expect(service.update('1', {})).rejects.toBeInstanceOf(NotFoundException);
    });

    it('should throw BadRequestException when upcCode changes to one that already exists', async () => {
      productFindOne.mockResolvedValueOnce(fakeProduct); // load product
      productFindOne.mockResolvedValueOnce({ id: 9, upcCode: '999' }); // upc uniqueness check

      await expect(service.update('1', { upcCode: '999' })).rejects.toThrow(
        'El código UPC ya existe',
      );
    });

    it('should throw when new subcategory does not belong to category', async () => {
      productFindOne.mockResolvedValueOnce(fakeProduct); // load product
      categoryFindOne.mockResolvedValueOnce(fakeCategory);
      subcategoryFindOne.mockResolvedValueOnce({ id: 2, code: 'SUB2', categoryId: 99 } as Subcategory);

      const result = service.update('1', { categoryCode: 'CAT1', subCategoryCode: 'SUB2' });
      await expect(result).rejects.toBeInstanceOf(BadRequestException);
      await expect(result).rejects.toThrow('La subcategoría no pertenece a la categoría especificada');
    });

    it('should update fields, save, reload and return the updated response', async () => {
      productFindOne.mockResolvedValueOnce(fakeProduct); // load product
      productFindOne.mockResolvedValueOnce(null); // upc uniqueness check (not found)
      productFindOne.mockResolvedValueOnce(fakeProduct); // reload after save
      categoryFindOne.mockResolvedValueOnce(fakeCategory);
      subcategoryFindOne.mockResolvedValueOnce(fakeSubcategory);
      productSave.mockResolvedValue(fakeProduct);

      const result = await service.update('1', {
        upcCode: '999',
        description: 'Updated product',
        categoryCode: 'CAT1',
        subCategoryCode: 'SUB1',
        addedBy: 'updater',
      });

      expect(productSave).toHaveBeenCalled();
      expect(result.upcCode).toBe('999');
      expect(result.description).toBe('Updated product');
      expect(result.categoryCode).toBe('CAT1');
      expect(result.subCategoryCode).toBe('SUB1');
      expect(result.addedBy).toBe('updater');
    });

    it('should keep existing relations when no categoryCode/subCategoryCode are provided', async () => {
      productFindOne.mockResolvedValueOnce(fakeProduct); // load with existing relations
      productFindOne.mockResolvedValueOnce(fakeProduct); // reload
      productSave.mockResolvedValue(fakeProduct);

      const result = await service.update('1', { description: 'Only description' });
      expect(categoryFindOne).not.toHaveBeenCalled();
      expect(subcategoryFindOne).not.toHaveBeenCalled();
      expect(result.categoryCode).toBe('CAT1');
      expect(result.subCategoryCode).toBe('SUB1');
    });

    it('should throw BadRequestException when reloaded product is null', async () => {
      productFindOne.mockResolvedValueOnce(fakeProduct); // load product
      productFindOne.mockResolvedValue(null); // reload returns null
      productSave.mockResolvedValue(fakeProduct);

      await expect(service.update('1', { description: 'x' })).rejects.toThrow(
        'Error al recargar el producto',
      );
    });
  });

  describe('remove', () => {
    it('should throw NotFoundException when product is not found', async () => {
      productFindOne.mockResolvedValue(null);

      await expect(service.remove('1')).rejects.toThrow('Producto no encontrado');
      await expect(service.remove('1')).rejects.toBeInstanceOf(NotFoundException);
      expect(productRemove).not.toHaveBeenCalled();
    });

    it('should call productRepo.remove when product is found', async () => {
      productFindOne.mockResolvedValueOnce(fakeProduct);

      await service.remove('1');
      expect(productRemove).toHaveBeenCalledWith(fakeProduct);
    });
  });

  describe('toResponse (create reload null path)', () => {
    it('should throw BadRequestException when reloaded product is null after create', async () => {
      stubValidateUpcNotFound();
      stubCategoryFound();
      stubSubcategoryFound();
      productCreate.mockReturnValue(fakeProduct);
      productSave.mockResolvedValue(fakeProduct);
      productFindOne.mockResolvedValue(null); // reload returns null

      await expect(service.create(makeDto())).rejects.toThrow('Error al recargar el producto');
    });
  });
});
