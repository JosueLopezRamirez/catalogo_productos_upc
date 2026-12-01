import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Category } from './entities/category.entity.js';
import { Subcategory } from '../subcategories/entities/subcategory.entity.js';
import type { CategoryResponse, SubcategoryResponse } from './types/category.types.js';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
    @InjectRepository(Subcategory)
    private readonly subcategoryRepo: Repository<Subcategory>,
  ) {}

  async findAll(): Promise<CategoryResponse[]> {
    const categories = await this.categoryRepo.find({ order: { id: 'ASC' } });
    return categories.map((c) => ({ id: c.id, code: c.code }));
  }

  async findSubcategories(categoryCode: string): Promise<SubcategoryResponse[]> {
    const category = await this.categoryRepo.findOne({ where: { code: categoryCode } });
    if (!category) {
      throw new NotFoundException('Categoría no encontrada');
    }

    const subcategories = await this.subcategoryRepo.find({
      where: { categoryId: category.id },
      order: { id: 'ASC' },
    });

    return subcategories.map((s) => ({ id: s.id, code: s.code, categoryId: s.categoryId }));
  }
}
