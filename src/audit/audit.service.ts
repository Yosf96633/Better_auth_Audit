import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';
import { CreateAuditEventDto } from './dto/create-audit-event.dto';

@Injectable()
export class AuditService {
  constructor(
    @InjectQueue('audit')
    private readonly auditQueue: Queue,
  ) {}

  async emitAuditLog(dto: CreateAuditEventDto) {
    await this.auditQueue.add(
      'audit-event',
      {
        eventType: dto.eventType,
        actorId: dto.actor.id,
        actorType: dto.actor.type,
        targetId: dto.target?.id ?? null,
        context: dto.context,
        metadata: dto.metadata,
        severity: dto.severity,
      },
      {
        removeOnComplete: true,
        removeOnFail: 100,
        attempts: 5,
        backoff: {
          type: 'fixed',
          delay: 3000,
        },
      },
    );

    return {
      success: true,
      message: 'audit queued successfully',
    };
  }
}
