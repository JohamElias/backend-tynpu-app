import { Body, Controller, Get, Param, Patch, Post, Query } from "@nestjs/common";
import { AllocationsService } from "./allocations.service";
import { CreateAllocationDto } from "./dto/create-allocation.dto";
import { UpdateAllocationDto } from "./dto/update-allocation.dto";

@Controller("allocations")
export class AllocationsController {
  constructor(private readonly service: AllocationsService) {}

  @Post()
  create(@Body() dto: CreateAllocationDto) {
    return this.service.create(dto);
  }

  @Get()
  findMany(
    @Query("consultantId") consultantId?: string,
    @Query("projectId") projectId?: string,
    @Query("limit") limit?: string,
    @Query("cursor") cursor?: string
  ) {
    return this.service.findMany({
      consultantId,
      projectId,
      limit: limit ? Number(limit) : 10,
      cursor,
    });
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.service.findOne(id);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() dto: UpdateAllocationDto) {
    return this.service.update(id, dto);
  }
}
