
import { db } from "./db";
import {
  users, profiles, universities, userUniversities, todos,
  type User, type InsertUser, type Profile, type InsertProfile,
  type University, type InsertUniversity, type UserUniversity, type InsertUserUniversity,
  type Todo,
  type InsertUserUniversity as ActionUniversityRequest // Alias for clarity
} from "@shared/schema";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  // User
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserStage(userId: number, stage: number): Promise<User>;

  // Profile
  getProfile(userId: number): Promise<Profile | undefined>;
  createProfile(profile: InsertProfile & { userId: number }): Promise<Profile>;

  // Universities
  getUniversities(): Promise<University[]>;
  createUniversity(university: InsertUniversity): Promise<University>; // For seeding

  // User Universities
  getUserUniversities(userId: number): Promise<(UserUniversity & { university: University })[]>;
  setUserUniversityStatus(userId: number, universityId: number, status: 'shortlisted' | 'locked'): Promise<UserUniversity>;
  
  // Todos
  getTodos(userId: number): Promise<Todo[]>;
  createTodo(userId: number, task: string, category: string): Promise<Todo>;
  toggleTodo(id: number): Promise<Todo>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUserStage(userId: number, stage: number): Promise<User> {
    const [user] = await db.update(users)
      .set({ currentStage: stage })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async getProfile(userId: number): Promise<Profile | undefined> {
    const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId));
    return profile;
  }

  async createProfile(profile: InsertProfile & { userId: number }): Promise<Profile> {
    const [newProfile] = await db.insert(profiles).values(profile).returning();
    return newProfile;
  }

  async getUniversities(): Promise<University[]> {
    return await db.select().from(universities);
  }

  async createUniversity(university: InsertUniversity): Promise<University> {
    const [newUni] = await db.insert(universities).values(university).returning();
    return newUni;
  }

  async getUserUniversities(userId: number): Promise<(UserUniversity & { university: University })[]> {
    const results = await db.select({
      userUniversity: userUniversities,
      university: universities,
    })
    .from(userUniversities)
    .innerJoin(universities, eq(userUniversities.universityId, universities.id))
    .where(eq(userUniversities.userId, userId));

    return results.map(r => ({
      ...r.userUniversity,
      university: r.university
    }));
  }

  async setUserUniversityStatus(userId: number, universityId: number, status: 'shortlisted' | 'locked'): Promise<UserUniversity> {
    // Check if exists
    const [existing] = await db.select().from(userUniversities)
      .where(and(eq(userUniversities.userId, userId), eq(userUniversities.universityId, universityId)));

    if (existing) {
      const [updated] = await db.update(userUniversities)
        .set({ status })
        .where(eq(userUniversities.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(userUniversities)
        .values({ userId, universityId, status })
        .returning();
      return created;
    }
  }

  async getTodos(userId: number): Promise<Todo[]> {
    return await db.select().from(todos).where(eq(todos.userId, userId));
  }

  async createTodo(userId: number, task: string, category: string): Promise<Todo> {
    const [todo] = await db.insert(todos)
      .values({ userId, task, category, completed: false })
      .returning();
    return todo;
  }

  async toggleTodo(id: number): Promise<Todo> {
    const [todo] = await db.select().from(todos).where(eq(todos.id, id));
    if (!todo) throw new Error("Todo not found");

    const [updated] = await db.update(todos)
      .set({ completed: !todo.completed })
      .where(eq(todos.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
