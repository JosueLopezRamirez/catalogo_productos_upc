import { IsNotEmpty, IsString, IsOptional, MaxLength } from 'class-validator';

export class CreateProductDto {
  @IsNotEmpty({ message: 'El código UPC es requerido' })
  @IsString()
  @MaxLength(14)
  upcCode: string;

  @IsNotEmpty({ message: 'La descripción es requerida' })
  @IsString()
  @MaxLength(500)
  description: string;

  @IsNotEmpty({ message: 'El código de categoría es requerido' })
  @IsString()
  categoryCode: string;

  @IsNotEmpty({ message: 'El código de subcategoría es requerido' })
  @IsString()
  subCategoryCode: string;

  @IsNotEmpty({ message: 'La fecha de creación es requerida' })
  @IsString()
  dateAdded: string;

  @IsNotEmpty({ message: 'La fecha de modificación es requerida' })
  @IsString()
  updatedDate: string;

  @IsNotEmpty({ message: 'El campo "Agregado por" es requerido' })
  @IsString()
  addedBy: string;

  @IsNotEmpty({ message: 'El campo "Modificado por" es requerido' })
  @IsString()
  modifiedBy: string;

  @IsOptional()
  @IsString()
  token?: string;
}
