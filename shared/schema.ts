import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const complianceStatusEnum = pgEnum("compliance_status", [
  "compliant",
  "in-progress", 
  "non-compliant",
  "not-applicable"
]);

export const evidenceTypeEnum = pgEnum("evidence_type", [
  "policy",
  "procedure",
  "configuration",
  "screenshot",
  "audit-report",
  "certification",
  "other"
]);

export const controls = pgTable("controls", {
  id: varchar("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  status: complianceStatusEnum("status").default("non-compliant").notNull(),
  lastUpdated: timestamp("last_updated").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const evidenceFiles = pgTable("evidence_files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  controlId: varchar("control_id").references(() => controls.id).notNull(),
  fileName: text("file_name").notNull(),
  originalName: text("original_name").notNull(),
  fileSize: integer("file_size").notNull(),
  mimeType: text("mime_type").notNull(),
  filePath: text("file_path").notNull(),
  description: text("description"),
  evidenceType: evidenceTypeEnum("evidence_type"),
  uploadedAt: timestamp("uploaded_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
  uploadedBy: text("uploaded_by").notNull(),
});

export const auditTrail = pgTable("audit_trail", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  controlId: varchar("control_id").references(() => controls.id).notNull(),
  action: text("action").notNull(),
  details: text("details"),
  performedBy: text("performed_by").notNull(),
  performedAt: timestamp("performed_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertControlSchema = createInsertSchema(controls).omit({
  lastUpdated: true,
});

export const insertEvidenceFileSchema = createInsertSchema(evidenceFiles).omit({
  id: true,
  uploadedAt: true,
});

export const insertAuditTrailSchema = createInsertSchema(auditTrail).omit({
  id: true,
  performedAt: true,
});

export type Control = typeof controls.$inferSelect;
export type InsertControl = z.infer<typeof insertControlSchema>;
export type EvidenceFile = typeof evidenceFiles.$inferSelect;
export type InsertEvidenceFile = z.infer<typeof insertEvidenceFileSchema>;
export type AuditTrail = typeof auditTrail.$inferSelect;
export type InsertAuditTrail = z.infer<typeof insertAuditTrailSchema>;
