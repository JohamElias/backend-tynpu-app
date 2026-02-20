import { IsEmail, IsOptional, IsString, MinLength } from "class-validator";

export class UpdateConsultantDto {
  @IsOptional()
  @IsString()
  @MinLength(3)
  fullName?: string;

  @IsOptional()
  @IsEmail()
  email?: string;
}
