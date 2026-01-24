import { Inject, Injectable } from '@nestjs/common';
import { NeonDatabase } from 'drizzle-orm/neon-serverless';
import { DRIZZLE_DB } from 'src/db/drizzle.provider';
import { CreateAuditEventDto } from './dto/create-audit-event.dto';
import { securityEvents } from 'src/db/security.events.schema';

@Injectable()
export class AuditRepository {
  constructor(@Inject(DRIZZLE_DB) private readonly db: NeonDatabase) {}

  async addAudit(data: CreateAuditEventDto) {
    try {
      await this.db.insert(securityEvents).values({
        eventType: data.eventType,
        actorId: data.actor.id,
        actorType: data.actor.type,
        targetId: data.target?.id,
        ipAddress: data.context.ipAddress,
        userAgent: data.context.userAgent,
        source: data.context.source,
        metadata: data.metadata,
        severity: data.severity,
      });
    } catch (error) {}
  }
}
