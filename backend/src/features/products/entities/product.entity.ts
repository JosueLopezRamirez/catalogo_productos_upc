import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import type { Category } from '../../categories/entities/category.entity.js';
import type { Subcategory } from '../../subcategories/entities/subcategory.entity.js';

@Entity()
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 14, unique: true, nullable: false })
  upcCode: string;

  @Column({ type: 'varchar', length: 500, nullable: false })
  description: string;

  @ManyToOne('Category', { nullable: false })
  category: Relation<Category>;

  @Column({ type: 'int', nullable: false })
  categoryId: number;

  @ManyToOne('Subcategory', 'products', { nullable: false })
  subcategory: Relation<Subcategory>;

  @Column({ type: 'int', nullable: false })
  subcategoryId: number;

  @Column({ type: 'timestamptz', nullable: false })
  dateAdded: Date;

  @Column({ type: 'timestamptz', nullable: false })
  updatedDate: Date;

  @Column({ type: 'varchar', length: 100, nullable: false })
  addedBy: string;

  @Column({ type: 'varchar', length: 100, nullable: false })
  modifiedBy: string;
}
