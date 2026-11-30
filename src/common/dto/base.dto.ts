import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';

export class BaseDto {
  @IsBoolean()
  @IsOptional()
  internalStatus?: boolean;

  @IsString()
  @IsOptional()
  message?: string;

  @IsString()
  @IsOptional()
  error?: string;

  @IsBoolean()
  @IsOptional()
  success?: boolean;

  @IsString()
  @IsOptional()
  statusCode?: string;

  @IsString()
  @IsOptional()
  timestamp?: string;
} 