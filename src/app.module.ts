import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { DbModule } from './db/db.module';
import { AuditModule } from './audit/audit.module';
@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), DbModule, AuditModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
