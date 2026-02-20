import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from "@nestjs/common";
import { ConsultantsService } from "./consultants.service";
import { CreateConsultantDto } from "./dto/create-consultant.dto";
import { UpdateConsultantDto } from "./dto/update-consultant.dto";

@Controller("consultants")
export class ConsultantsController {
  constructor(private readonly service: ConsultantsService) {}

  @Post()
  create(@Body() dto: CreateConsultantDto) {
    return this.service.create(dto);
  }

  @Get()
  findMany(@Query("limit") limit?: string, @Query("cursor") cursor?: string) {
    return this.service.findMany(limit ? Number(limit) : 10, cursor);
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.service.findOne(id);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() dto: UpdateConsultantDto) {
    return this.service.update(id, dto);
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.service.remove(id);
  }
}
