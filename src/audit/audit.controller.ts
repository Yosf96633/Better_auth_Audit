import { Body, Controller, Post } from '@nestjs/common';
import { AuditService } from './audit.service';
import { CreateAuditEventDto } from './dto/create-audit-event.dto';

@Controller('audit')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Post('emit')
  emitAuditLog(@Body() dto: CreateAuditEventDto) {
    return this.auditService.emitAuditLog(dto);
  }
}
