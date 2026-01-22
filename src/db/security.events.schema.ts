import {
  pgTable,
  uuid,
  varchar,
  text,
  jsonb,
  timestamp,
  index,
} from "drizzle-orm/pg-core";

/**
 * Immutable security audit events
 * Append-only table
 */
export const securityEvents = pgTable(
  "security_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    eventType: varchar("event_type", { length: 100 }).notNull(),

    actorId: varchar("actor_id", { length: 255 }).notNull(),

    actorType: varchar("actor_type", { length: 50 }).notNull(),

    targetId: varchar("target_id", { length: 255 }),

    ipAddress: varchar("ip_address", { length: 45 }).notNull(),

    userAgent: text("user_agent").notNull(),

    metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull(),

    severity: varchar("severity", { length: 20 }).notNull(),

    source: varchar("source", { length: 100 }).notNull(),

    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    eventTypeIdx: index("idx_security_events_event_type").on(
      table.eventType
    ),
    actorIdIdx: index("idx_security_events_actor_id").on(
      table.actorId
    ),
    createdAtIdx: index("idx_security_events_created_at").on(
      table.createdAt
    ),
  })
);
