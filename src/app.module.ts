import { Module } from "@nestjs/common";
import { PrismaModule } from "./prisma/prisma.module";
import { ConsultantsModule } from "./modules/consultants/consultants.module";
import { ProjectsModule } from "./modules/projects/projects.module";
import { AllocationsModule } from "./modules/allocations/allocations.module";
@Module({
  imports: [PrismaModule, ConsultantsModule, ProjectsModule, AllocationsModule],
})
export class AppModule {}
