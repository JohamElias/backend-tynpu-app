import { IsDateString, IsString } from "class-validator";

export class CreateAllocationDto {
  @IsString()
  consultantId!: string;

  @IsString()
  projectId!: string;

  @IsDateString()
  startAt!: string;

  @IsDateString()
  endAt!: string;
}
