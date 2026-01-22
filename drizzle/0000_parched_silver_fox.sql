CREATE TABLE "security_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"event_type" varchar(100) NOT NULL,
	"actor_id" varchar(255) NOT NULL,
	"actor_type" varchar(50) NOT NULL,
	"target_id" varchar(255),
	"ip_address" varchar(45) NOT NULL,
	"user_agent" text NOT NULL,
	"metadata" jsonb NOT NULL,
	"severity" varchar(20) NOT NULL,
	"source" varchar(100) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "idx_security_events_event_type" ON "security_events" USING btree ("event_type");--> statement-breakpoint
CREATE INDEX "idx_security_events_actor_id" ON "security_events" USING btree ("actor_id");--> statement-breakpoint
CREATE INDEX "idx_security_events_created_at" ON "security_events" USING btree ("created_at");