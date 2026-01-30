
import { pgTable, text, serial, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLES ===

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  currentStage: integer("current_stage").default(1).notNull(), // 1: Onboarding, 2: Dashboard, 3: Counsellor, 4: Shortlist, 5: Application
});

export const profiles = pgTable("profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  educationLevel: text("education_level").notNull(),
  graduationYear: integer("graduation_year").notNull(),
  gpa: text("gpa").notNull(), // text to handle various formats e.g. "3.8/4.0" or "8.5/10"
  intendedDegree: text("intended_degree").notNull(),
  fieldOfStudy: text("field_of_study").notNull(),
  budgetRange: text("budget_range").notNull(),
  preferredCountries: text("preferred_countries").array().notNull(), // stored as array
  standardizedTests: jsonb("standardized_tests").$type<{ielts?: string, gre?: string, toefl?: string}>().notNull(),
});

export const universities = pgTable("universities", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  location: text("location").notNull(),
  country: text("country").notNull(),
  costLevel: text("cost_level").notNull(), // Low, Medium, High
  acceptanceRate: text("acceptance_rate").notNull(), // High, Medium, Low
  ranking: integer("ranking").notNull(),
  programs: text("programs").array().notNull(),
});

export const userUniversities = pgTable("user_universities", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  universityId: integer("university_id").notNull().references(() => universities.id),
  status: text("status").notNull(), // 'shortlisted', 'locked'
  aiNote: text("ai_note"), // Personalized reason why this fits
});

export const todos = pgTable("todos", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  task: text("task").notNull(),
  category: text("category").notNull(), // 'documentation', 'exam', 'application'
  completed: boolean("completed").default(false).notNull(),
});

// === SCHEMAS ===

export const insertUserSchema = createInsertSchema(users).pick({ username: true });
export const insertProfileSchema = createInsertSchema(profiles).omit({ id: true, userId: true });
export const insertUniversitySchema = createInsertSchema(universities).omit({ id: true });
export const insertUserUniversitySchema = createInsertSchema(userUniversities).omit({ id: true, aiNote: true });
export const insertTodoSchema = createInsertSchema(todos).omit({ id: true, userId: true });

// === TYPES ===

export type User = typeof users.$inferSelect;
export type Profile = typeof profiles.$inferSelect;
export type University = typeof universities.$inferSelect;
export type UserUniversity = typeof userUniversities.$inferSelect;
export type Todo = typeof todos.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertProfile = z.infer<typeof insertProfileSchema>;
export type InsertUserUniversity = z.infer<typeof insertUserUniversitySchema>;

// API Payloads
export type LoginRequest = { username: string };
export type OnboardingRequest = InsertProfile;
export type ActionUniversityRequest = { universityId: number, status: 'shortlisted' | 'locked' };

