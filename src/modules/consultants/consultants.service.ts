import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { CreateConsultantDto } from "./dto/create-consultant.dto";
import { UpdateConsultantDto } from "./dto/update-consultant.dto";

@Injectable()
export class ConsultantsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateConsultantDto) {
    try {
      return await this.prisma.consultant.create({ data: dto });
    } catch (e: any) {
      if (e?.code === "P2002") throw new BadRequestException("Email already exists");
      throw e;
    }
  }

  async findMany(limit = 10, cursor?: string) {
    const take = Math.min(Math.max(limit, 1), 50);

    const items = await this.prisma.consultant.findMany({
      take: take + 1,
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
      orderBy: { createdAt: "asc" },
    });

    const hasNext = items.length > take;
    const data = hasNext ? items.slice(0, take) : items;
    const nextCursor = hasNext ? data[data.length - 1].id : null;

    return { data, nextCursor };
  }

  async findOne(id: string) {
    const found = await this.prisma.consultant.findUnique({ where: { id } });
    if (!found) throw new NotFoundException("Consultant not found");
    return found;
  }

  async update(id: string, dto: UpdateConsultantDto) {
    await this.findOne(id);
    try {
      return await this.prisma.consultant.update({ where: { id }, data: dto });
    } catch (e: any) {
      if (e?.code === "P2002") throw new BadRequestException("Email already exists");
      throw e;
    }
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.consultant.delete({ where: { id } });
    return { ok: true };
  }
}
