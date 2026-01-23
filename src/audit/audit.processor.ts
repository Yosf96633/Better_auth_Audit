import { Inject, Injectable, Logger } from '@nestjs/common';
import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { NeonDatabase } from 'drizzle-orm/neon-serverless';
import { DRIZZLE_DB } from 'src/db/drizzle.provider';
import { securityEvents } from 'src/db/security.events.schema';

@Processor('audit')
@Injectable()
export class AuditProcessor extends WorkerHost {
  private readonly logger = new Logger(AuditProcessor.name);

  constructor(
    @Inject(DRIZZLE_DB)
    private readonly db: NeonDatabase,
  ) {
    super();
  }

  async process(job: Job) {
    try {
      const data = job.data;

      // Validate data before processing
      if (!data.eventType || !data.actorId) {
        throw new Error('Invalid job data: missing required fields');
      }

      await this.db.insert(securityEvents).values({
        eventType: data.eventType,
        actorId: data.actorId,
        actorType: data.actorType,
        targetId: data.targetId,
        ipAddress: data.context.ipAddress,
        userAgent: data.context.userAgent,
        source: data.context.source,
        metadata: data.metadata,
        severity: data.severity,
      });

      this.logger.log(`Successfully stored audit event ${job.id}`);
      return { stored: true };
    } catch (error) {
      const isRetryable = this.isRetryableError(error);
      
      this.logger.error(
        `Job ${job.id} failed (attempt ${job.attemptsMade}/${job.opts.attempts}): ${error.message}`,
        error.stack,
      );

      if (!isRetryable) {
        // Don't retry - handle gracefully
        await this.handleNonRetryableError(job, error);
        return { stored: false, error: error.message };
      }

      // Retryable error - throw to trigger retry mechanism
      throw error;
    }
  }

  // Worker lifecycle events
  @OnWorkerEvent('ready')
  onReady() {
    this.logger.log('✅ Audit worker is ready and listening for jobs');
  }

  @OnWorkerEvent('active')
  onActive(job: Job) {
    this.logger.debug(`🔄 Processing job ${job.id} (${job.name})`);
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job, result: any) {
    this.logger.log(`✅ Job ${job.id} completed: ${JSON.stringify(result)}`);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job, error: Error) {
    const isLastAttempt = job.attemptsMade >= (job.opts.attempts || 1);
    
    if (isLastAttempt) {
      this.logger.error(
        `❌ Job ${job.id} PERMANENTLY FAILED after ${job.attemptsMade} attempts`,
        error.stack,
      );
      this.sendCriticalAlert(job, error);
    } else {
      this.logger.warn(
        `⚠️ Job ${job.id} failed, will retry (${job.attemptsMade}/${job.opts.attempts})`,
      );
    }
  }

  @OnWorkerEvent('error')
  onError(error: Error) {
    // Worker-level errors (Redis connection lost, etc.)
    this.logger.error(`🔥 Worker error: ${error.message}`, error.stack);
  }

  @OnWorkerEvent('stalled')
  onStalled(jobId: string) {
    this.logger.warn(`⏸️ Job ${jobId} stalled (took too long)`);
  }

  private isRetryableError(error: any): boolean {
    // Database connection errors - RETRY
    if (
      error.code === 'ECONNREFUSED' ||
      error.code === 'ETIMEDOUT' ||
      error.code === 'ENOTFOUND' ||
      error.message?.includes('connection')
    ) {
      return true;
    }

    // Validation/data errors - DON'T RETRY
    if (
      error.message?.includes('Invalid') ||
      error.message?.includes('missing required') ||
      error.constraint // Database constraint violation
    ) {
      return false;
    }

    // Database errors that might be temporary - RETRY
    if (error.code === '57P03' || error.code === '40001') {
      return true;
    }

    // Default: retry
    return true;
  }

  private async handleNonRetryableError(job: Job, error: Error) {
    this.logger.error(
      `Non-retryable error for job ${job.id}. Logging to backup.`,
      {
        jobData: job.data,
        error: error.message,
        stack: error.stack,
      },
    );

    // Option 1: Write to a "failed_audits" table
    // await this.db.insert(failedAudits).values({ ... });

    // Option 2: Write to file system
    // await fs.appendFile('failed-audits.log', JSON.stringify({ ... }));

    // Option 3: Send to monitoring service
    // await this.sendToSentry(job, error);
  }

  private sendCriticalAlert(job: Job, error: Error) {
    // Send alert to Slack, email, PagerDuty, etc.
    this.logger.error('🚨 CRITICAL: Audit job permanently failed', {
      jobId: job.id,
      jobData: job.data,
      error: error.message,
      attempts: job.attemptsMade,
    });

    // Example: Send to Slack webhook
    // await fetch(SLACK_WEBHOOK_URL, {
    //   method: 'POST',
    //   body: JSON.stringify({
    //     text: `Audit job ${job.id} failed permanently: ${error.message}`
    //   })
    // });
  }
}