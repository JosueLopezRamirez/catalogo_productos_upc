import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import type { Category } from '../../categories/entities/category.entity.js';
import type { Product } from '../../products/entities/product.entity.js';

@Entity()
export class Subcategory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', unique: true, nullable: false })
  code: string;

  @ManyToOne('Category', 'subcategories', { nullable: false })
  category: Relation<Category>;

  @Column({ type: 'int', nullable: false })
  categoryId: number;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @OneToMany('Product', 'subcategory')
  products: Relation<Product[]>;
}
