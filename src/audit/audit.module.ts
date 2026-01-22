import { Module } from '@nestjs/common';
import { AuditService } from './audit.service';
import { AuditController } from './audit.controller';
import { DbModule } from 'src/db/db.module';

@Module({
  providers: [AuditService],
  controllers: [AuditController],
  imports:[DbModule]
})
export class AuditModule {}
