import { Module } from '@nestjs/common';
import { AuditService } from './audit.service';
import { AuditController } from './audit.controller';
import { DbModule } from 'src/db/db.module';
import { BullModule } from '@nestjs/bullmq';
import { AuditProcessor } from './audit.processor';

@Module({
  providers: [AuditService , AuditProcessor],
  controllers: [AuditController],
  imports: [
    DbModule,
    BullModule.registerQueue({
      name: 'audit',
    }),
  ],
})
export class AuditModule {}
