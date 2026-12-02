import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateProductDto {
  @IsOptional()
  @IsString()
  @MaxLength(14)
  upcCode?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @IsString()
  categoryCode?: string;

  @IsOptional()
  @IsString()
  subCategoryCode?: string;

  @IsOptional()
  @IsString()
  dateAdded?: string;

  @IsOptional()
  @IsString()
  updatedDate?: string;

  @IsOptional()
  @IsString()
  addedBy?: string;

  @IsOptional()
  @IsString()
  modifiedBy?: string;

  @IsOptional()
  @IsString()
  token?: string;
}
