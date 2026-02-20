import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { CreateAllocationDto } from "./dto/create-allocation.dto";
import { UpdateAllocationDto } from "./dto/update-allocation.dto";

@Injectable()
export class AllocationsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateAllocationDto) {
    const startAt = new Date(dto.startAt);
    const endAt = new Date(dto.endAt);

    if (isNaN(startAt.getTime()) || isNaN(endAt.getTime())) {
      throw new BadRequestException("Invalid dates");
    }
    if (endAt <= startAt) {
      throw new BadRequestException("endAt must be greater than startAt");
    }

    const consultant = await this.prisma.consultant.findUnique({ where: { id: dto.consultantId } });
    if (!consultant) throw new NotFoundException("Consultant not found");

    const project = await this.prisma.project.findUnique({ where: { id: dto.projectId } });
    if (!project) throw new NotFoundException("Project not found");

    const overlap = await this.prisma.allocation.findFirst({
      where: {
        consultantId: dto.consultantId,
        startAt: { lt: endAt },
        endAt: { gt: startAt },
      },
    });

    if (overlap) {
      throw new BadRequestException("Consultor tiene una asignación que se superpone en ese rango de fechas");
    }

    return this.prisma.allocation.create({
      data: {
        consultantId: dto.consultantId,
        projectId: dto.projectId,
        startAt,
        endAt,
      },
    });
  }

  async findMany(params: {
    consultantId?: string;
    projectId?: string;
    limit?: number;
    cursor?: string;
  }) {
    const take = Math.min(Math.max(params.limit ?? 10, 1), 50);

    const where: any = {};
    if (params.consultantId) where.consultantId = params.consultantId;
    if (params.projectId) where.projectId = params.projectId;

    const items = await this.prisma.allocation.findMany({
      where,
      take: take + 1,
      ...(params.cursor ? { skip: 1, cursor: { id: params.cursor } } : {}),
      orderBy: { createdAt: "asc" },
      include: {
        consultant: true,
        project: true,
      },
    });

    const hasNext = items.length > take;
    const data = hasNext ? items.slice(0, take) : items;
    const nextCursor = hasNext ? data[data.length - 1].id : null;

    return { data, nextCursor };
  }

  async findOne(id: string) {
    const allocation = await this.prisma.allocation.findUnique({
      where: { id },
      include: { consultant: true, project: true },
    });
    if (!allocation) throw new NotFoundException("Allocation not found");
    return allocation;
  }

  async update(id: string, dto: UpdateAllocationDto) {
    const existing = await this.findOne(id);

    const startAt = dto.startAt ? new Date(dto.startAt) : existing.startAt;
    const endAt = dto.endAt ? new Date(dto.endAt) : existing.endAt;

    if (isNaN(startAt.getTime()) || isNaN(endAt.getTime())) {
      throw new BadRequestException("Invalid dates");
    }
    if (endAt <= startAt) {
      throw new BadRequestException("endAt must be greater than startAt");
    }

    const consultantId = dto.consultantId ?? existing.consultantId;
    if (dto.consultantId) {
      const consultant = await this.prisma.consultant.findUnique({ where: { id: consultantId } });
      if (!consultant) throw new NotFoundException("Consultant not found");
    }

    if (dto.projectId) {
      const project = await this.prisma.project.findUnique({ where: { id: dto.projectId } });
      if (!project) throw new NotFoundException("Project not found");
    }

    const overlap = await this.prisma.allocation.findFirst({
      where: {
        id: { not: id },
        consultantId,
        startAt: { lt: endAt },
        endAt: { gt: startAt },
      },
    });

    if (overlap) {
      throw new BadRequestException("Consultor tiene una asignación que se superpone en ese rango de fechas");
    }

    return this.prisma.allocation.update({
      where: { id },
      data: {
        consultantId: dto.consultantId,
        projectId: dto.projectId,
        startAt: dto.startAt ? startAt : undefined,
        endAt: dto.endAt ? endAt : undefined,
      },
    });
  }
}
