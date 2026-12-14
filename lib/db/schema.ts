import {
  bigint,
  boolean,
  char,
  date,
  integer,
  jsonb,
  pgTable,
  smallint,
  text,
  timestamp,
  varchar,
} from 'drizzle-orm/pg-core'

// ---- Better Auth tables (camelCase columns are Better Auth defaults) ----
export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

// ---- AHRMS tables (mirrors github.com/ybargs/ahrms_updating_ui sql/01_schema.sql) ----
// Timestamps are stored without time zone in Philippine local time, so they are read as strings.
const ts = (name: string) => timestamp(name, { mode: 'string' })

export const users = pgTable('users', {
  userId: integer('user_id').primaryKey().generatedByDefaultAsIdentity(),
  role: varchar('role').notNull(),
  organizationName: varchar('organization_name'),
  fullName: varchar('full_name').notNull(),
  email: varchar('email').notNull(),
  passwordHash: varchar('password_hash').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: ts('created_at').notNull(),
  updatedAt: ts('updated_at'),
  lastLoginAt: ts('last_login_at'),
})

export const offenders = pgTable('offenders', {
  offenderId: integer('offender_id').primaryKey().generatedByDefaultAsIdentity(),
  firstName: varchar('first_name').notNull(),
  middleName: varchar('middle_name'),
  lastName: varchar('last_name').notNull(),
  alias: varchar('alias'),
  birthDate: date('birth_date', { mode: 'string' }),
  sex: char('sex', { length: 1 }),
  address: varchar('address'),
})

export const offenseTypes = pgTable('offense_types', {
  offenseTypeId: integer('offense_type_id').primaryKey().generatedByDefaultAsIdentity(),
  name: varchar('name').notNull(),
  description: text('description'),
  severityLevel: smallint('severity_level').notNull(),
})

export const incidents = pgTable('incidents', {
  incidentId: integer('incident_id').primaryKey().generatedByDefaultAsIdentity(),
  incidentNo: varchar('incident_no').notNull(),
  reportedBy: integer('reported_by').notNull(),
  offenseTypeId: integer('offense_type_id').notNull(),
  incidentDate: date('incident_date', { mode: 'string' }).notNull(),
  location: varchar('location').notNull(),
  description: text('description').notNull(),
  status: varchar('status').notNull(),
  createdAt: ts('created_at').notNull(),
  updatedAt: ts('updated_at'),
})

export const incidentOffenders = pgTable('incident_offenders', {
  incidentOffenderId: integer('incident_offender_id').primaryKey().generatedByDefaultAsIdentity(),
  incidentId: integer('incident_id').notNull(),
  offenderId: integer('offender_id').notNull(),
  role: varchar('role').notNull(),
  outcome: varchar('outcome'),
})

export const incidentAnimals = pgTable('incident_animals', {
  incidentAnimalId: integer('incident_animal_id').primaryKey().generatedByDefaultAsIdentity(),
  incidentId: integer('incident_id').notNull(),
  species: varchar('species').notNull(),
  name: varchar('name'),
  conditionOutcome: varchar('condition_outcome'),
})

export const evidence = pgTable('evidence', {
  evidenceId: integer('evidence_id').primaryKey().generatedByDefaultAsIdentity(),
  incidentId: integer('incident_id').notNull(),
  uploadedBy: integer('uploaded_by').notNull(),
  sourceLink: varchar('source_link').notNull(),
  mediaType: varchar('media_type').notNull(),
  caption: varchar('caption'),
  uploadedAt: ts('uploaded_at').notNull(),
})

export const disputes = pgTable('disputes', {
  disputeId: integer('dispute_id').primaryKey().generatedByDefaultAsIdentity(),
  incidentOffenderId: integer('incident_offender_id').notNull(),
  submittedBy: integer('submitted_by').notNull(),
  reviewedBy: integer('reviewed_by'),
  disputeStatus: varchar('dispute_status').notNull(),
  reason: text('reason').notNull(),
  resolution: text('resolution'),
  submittedAt: ts('submitted_at').notNull(),
  reviewedAt: ts('reviewed_at'),
})

export const auditLogs = pgTable('audit_logs', {
  logId: bigint('log_id', { mode: 'number' }).primaryKey().generatedByDefaultAsIdentity(),
  userId: integer('user_id'),
  action: varchar('action').notNull(),
  entityType: varchar('entity_type').notNull(),
  entityId: varchar('entity_id'),
  loggedAt: ts('logged_at').notNull(),
  requestId: varchar('request_id'),
  detailsJson: jsonb('details_json').$type<Record<string, unknown> | null>(),
})

export type Staff = typeof users.$inferSelect
