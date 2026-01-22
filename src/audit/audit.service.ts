import {
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { NeonDatabase } from 'drizzle-orm/neon-serverless';
import { DRIZZLE_DB } from 'src/db/drizzle.provider';
import { CreateAuditEventDto } from './dto/create-audit-event.dto';
import { securityEvents } from 'src/db/security.events.schema';

@Injectable()
export class AuditService {
  constructor(@Inject(DRIZZLE_DB) private readonly db: NeonDatabase) {}

  async emitAuditLog(dto: CreateAuditEventDto) {
    try {
      await this.db.insert(securityEvents).values({
        eventType: dto.eventType,
        actorId: dto.actor.id,
        actorType: dto.actor.type,
        targetId: dto.target?.id,
        ipAddress: dto.context.ipAddress,
        userAgent: dto.context.userAgent,
        source: dto.context.source,
        metadata: dto.metadata,
        severity: dto.severity,
      });
      return {
        success: true,
        message: 'audit added successfully',
      };
    } catch (error) {
      throw new InternalServerErrorException('Failed to insert audit log!');
    }
  }
}
