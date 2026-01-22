import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsObject,
  ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";

enum ActorType {
  USER = "USER",
  ADMIN = "ADMIN",
  SYSTEM = "SYSTEM",
}

enum Severity {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
  CRITICAL = "CRITICAL",
}
class ActorDto {
  @IsString()
  @IsNotEmpty()
  id: string;

  @IsEnum(ActorType)
  type: ActorType;
}

class TargetDto {
  @IsString()
  @IsNotEmpty()
  id: string;
}

class ContextDto {
  @IsString()
  @IsNotEmpty()
  ipAddress: string;

  @IsString()
  @IsNotEmpty()
  userAgent: string;

  @IsString()
  @IsNotEmpty()
  source: string;
}

export class CreateAuditEventDto {
  @IsString()
  @IsNotEmpty()
  eventType: string;

  @ValidateNested()
  @Type(() => ActorDto)
  actor: ActorDto;

  @ValidateNested()
  @Type(() => TargetDto)
  target?: TargetDto;

  @ValidateNested()
  @Type(() => ContextDto)
  context: ContextDto;

  @IsEnum(Severity)
  severity: Severity;

  @IsObject()
  metadata: Record<string, unknown>;
}
