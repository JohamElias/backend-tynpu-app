import { IsDateString, IsOptional, IsString } from "class-validator";

export class UpdateAllocationDto {
  @IsOptional()
  @IsString()
  consultantId?: string;

  @IsOptional()
  @IsString()
  projectId?: string;

  @IsOptional()
  @IsDateString()
  startAt?: string;

  @IsOptional()
  @IsDateString()
  endAt?: string;
}
