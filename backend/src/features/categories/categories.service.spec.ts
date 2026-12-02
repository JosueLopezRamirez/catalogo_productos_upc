import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import type { ObjectLiteral, Repository } from 'typeorm';

import { CategoriesService } from './categories.service.js';
import { Category } from './entities/category.entity.js';
import { Subcategory } from '../subcategories/entities/subcategory.entity.js';

type MockRepo<T extends ObjectLiteral = any> = Partial<Record<keyof Repository<T>, ReturnType<typeof vi.fn>>>;

describe('CategoriesService', () => {
  let service: CategoriesService;
  let categoryRepo: MockRepo<Category>;
  let subcategoryRepo: MockRepo<Subcategory>;

  const mockCategories: Category[] = [
    { id: 1, code: 'BEB', createdAt: new Date() } as Category,
    { id: 2, code: 'LAC', createdAt: new Date() } as Category,
  ];

  const mockSubcategories: Subcategory[] = [
    { id: 1, code: 'BEB-ENE', categoryId: 1 } as Subcategory,
    { id: 2, code: 'BEB-GAS', categoryId: 1 } as Subcategory,
  ];

  beforeEach(async () => {
    categoryRepo = { find: vi.fn(), findOne: vi.fn() };
    subcategoryRepo = { find: vi.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoriesService,
        { provide: getRepositoryToken(Category), useValue: categoryRepo },
        { provide: getRepositoryToken(Subcategory), useValue: subcategoryRepo },
      ],
    }).compile();

    service = module.get<CategoriesService>(CategoriesService);
  });

  describe('findAll', () => {
    it('should return all categories', async () => {
      (categoryRepo.find as ReturnType<typeof vi.fn>).mockResolvedValue(mockCategories);

      const result = await service.findAll();

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({ id: 1, code: 'BEB' });
      expect(result[1]).toEqual({ id: 2, code: 'LAC' });
    });

    it('should return empty array when no categories exist', async () => {
      (categoryRepo.find as ReturnType<typeof vi.fn>).mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toEqual([]);
    });
  });

  describe('findSubcategories', () => {
    it('should return subcategories for a valid category code', async () => {
      (categoryRepo.findOne as ReturnType<typeof vi.fn>).mockResolvedValue(mockCategories[0]);
      (subcategoryRepo.find as ReturnType<typeof vi.fn>).mockResolvedValue(mockSubcategories);

      const result = await service.findSubcategories('BEB');

      expect(result).toHaveLength(2);
      expect(result[0].code).toBe('BEB-ENE');
      expect(categoryRepo.findOne).toHaveBeenCalledWith({ where: { code: 'BEB' } });
      expect(subcategoryRepo.find).toHaveBeenCalledWith({
        where: { categoryId: 1 },
        order: { id: 'ASC' },
      });
    });

    it('should throw NotFoundException for non-existent category code', async () => {
      (categoryRepo.findOne as ReturnType<typeof vi.fn>).mockResolvedValue(null);

      await expect(service.findSubcategories('XXXXX')).rejects.toThrow(NotFoundException);
      await expect(service.findSubcategories('XXXXX')).rejects.toThrow('Categoría no encontrada');
    });

    it('should return empty array when category has no subcategories', async () => {
      (categoryRepo.findOne as ReturnType<typeof vi.fn>).mockResolvedValue(mockCategories[1]);
      (subcategoryRepo.find as ReturnType<typeof vi.fn>).mockResolvedValue([]);

      const result = await service.findSubcategories('LAC');

      expect(result).toEqual([]);
    });
  });
});
