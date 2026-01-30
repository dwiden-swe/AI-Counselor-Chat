
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import session from "express-session";
import MemoryStore from "memorystore";

const SessionStore = MemoryStore(session);

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Session Setup
  app.use(
    session({
      secret: "hackathon-secret", // In production use env var
      resave: false,
      saveUninitialized: false,
      store: new SessionStore({
        checkPeriod: 86400000,
      }),
      cookie: { secure: process.env.NODE_ENV === "production" },
    })
  );

  // Authentication Middleware
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    next();
  };

  // === AUTH ROUTES ===

  app.post(api.auth.login.path, async (req, res) => {
    const { username } = api.auth.login.input.parse(req.body);
    let user = await storage.getUserByUsername(username);
    
    if (!user) {
      user = await storage.createUser({ username });
      res.status(201);
    } else {
      res.status(200);
    }
    
    (req.session as any).userId = user.id;
    res.json(user);
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.session.destroy(() => {
      res.json({ success: true });
    });
  });

  app.get(api.auth.me.path, async (req, res) => {
    if (!(req.session as any).userId) {
      return res.status(401).json({ message: "Not logged in" });
    }
    const user = await storage.getUser((req.session as any).userId);
    res.json(user);
  });

  // === PROFILE ROUTES ===

  app.get(api.profile.get.path, requireAuth, async (req, res) => {
    const profile = await storage.getProfile((req.session as any).userId);
    res.json(profile || null);
  });

  app.post(api.profile.create.path, requireAuth, async (req, res) => {
    const userId = (req.session as any).userId;
    const input = api.profile.create.input.parse(req.body);
    
    const profile = await storage.createProfile({ ...input, userId });
    
    // Update stage to Dashboard (2) if currently on Onboarding (1)
    const user = await storage.getUser(userId);
    if (user && user.currentStage === 1) {
      await storage.updateUserStage(userId, 2);
    }
    
    res.json(profile);
  });

  // === UNIVERSITY ROUTES ===

  app.get(api.universities.list.path, requireAuth, async (req, res) => {
    const universities = await storage.getUniversities();
    
    // Update stage to University Shortlist (4) if currently on Counsellor (3)
    // This is triggered when viewing the list usually
    const userId = (req.session as any).userId;
    const user = await storage.getUser(userId);
    if (user && user.currentStage === 3) {
        await storage.updateUserStage(userId, 4);
    }

    res.json(universities);
  });

  // === USER UNIVERSITY ROUTES ===

  app.get(api.userUniversities.list.path, requireAuth, async (req, res) => {
    const userId = (req.session as any).userId;
    const list = await storage.getUserUniversities(userId);
    res.json(list);
  });

  app.post(api.userUniversities.action.path, requireAuth, async (req, res) => {
    const userId = (req.session as any).userId;
    const { universityId, status } = api.userUniversities.action.input.parse(req.body);
    
    // If locking, verify we can lock (e.g. only one locked?) - for now allow replacement
    if (status === 'locked') {
        // Unlock any currently locked university
        const currentList = await storage.getUserUniversities(userId);
        for (const item of currentList) {
            if (item.status === 'locked' && item.universityId !== universityId) {
                await storage.setUserUniversityStatus(userId, item.universityId, 'shortlisted');
            }
        }

        // Update stage to Application (5)
        await storage.updateUserStage(userId, 5);
        
        // Generate initial todos
        await generateTodosForUser(userId);
    }

    const result = await storage.setUserUniversityStatus(userId, universityId, status);
    res.json(result);
  });

  // === TODOS ROUTES ===

  app.get(api.todos.list.path, requireAuth, async (req, res) => {
    const userId = (req.session as any).userId;
    const todos = await storage.getTodos(userId);
    res.json(todos);
  });

  app.patch(api.todos.toggle.path, requireAuth, async (req, res) => {
    const id = parseInt(req.params.id);
    const todo = await storage.toggleTodo(id);
    res.json(todo);
  });

  app.post(api.todos.generate.path, requireAuth, async (req, res) => {
    const userId = (req.session as any).userId;
    await generateTodosForUser(userId);
    const todos = await storage.getTodos(userId);
    res.json(todos);
  });


  // === SEED DATA ===
  await seedDatabase();

  return httpServer;
}

async function generateTodosForUser(userId: number) {
    const existing = await storage.getTodos(userId);
    if (existing.length > 0) return; // Already generated

    const tasks = [
        { task: "Draft Statement of Purpose (SOP)", category: "documentation" },
        { task: "Request Letters of Recommendation", category: "documentation" },
        { task: "Prepare Academic Transcripts", category: "documentation" },
        { task: "Book TOEFL/IELTS Exam", category: "exam" },
        { task: "Fill Application Form", category: "application" },
        { task: "Pay Application Fee", category: "application" },
    ];

    for (const t of tasks) {
        await storage.createTodo(userId, t.task, t.category);
    }
}

async function seedDatabase() {
    const unis = await storage.getUniversities();
    if (unis.length > 0) return;

    const dummyUnis = [
        { name: "Stanford University", location: "California, USA", country: "USA", costLevel: "High", acceptanceRate: "Low", ranking: 3, programs: ["CS", "MBA", "Engineering"] },
        { name: "MIT", location: "Massachusetts, USA", country: "USA", costLevel: "High", acceptanceRate: "Low", ranking: 1, programs: ["CS", "Physics", "Engineering"] },
        { name: "University of Oxford", location: "Oxford, UK", country: "UK", costLevel: "High", acceptanceRate: "Low", ranking: 2, programs: ["Law", "Humanities", "Medicine"] },
        { name: "ETH Zurich", location: "Zurich, Switzerland", country: "Switzerland", costLevel: "Low", acceptanceRate: "Medium", ranking: 9, programs: ["Engineering", "Architecture"] },
        { name: "National University of Singapore", location: "Singapore", country: "Singapore", costLevel: "Medium", acceptanceRate: "Medium", ranking: 8, programs: ["CS", "Business"] },
        { name: "University of Melbourne", location: "Melbourne, Australia", country: "Australia", costLevel: "Medium", acceptanceRate: "High", ranking: 14, programs: ["Arts", "Commerce"] },
        { name: "Technical University of Munich", location: "Munich, Germany", country: "Germany", costLevel: "Low", acceptanceRate: "Medium", ranking: 28, programs: ["Engineering", "Data Science"] },
        { name: "University of Toronto", location: "Toronto, Canada", country: "Canada", costLevel: "Medium", acceptanceRate: "High", ranking: 21, programs: ["CS", "Life Sciences"] },
        { name: "IIT Bombay", location: "Mumbai, India", country: "India", costLevel: "Low", acceptanceRate: "Low", ranking: 172, programs: ["Engineering", "Design"] },
        { name: "University of Amsterdam", location: "Amsterdam, Netherlands", country: "Netherlands", costLevel: "Medium", acceptanceRate: "High", ranking: 55, programs: ["Psychology", "Economics"] },
    ];

    for (const u of dummyUnis) {
        await storage.createUniversity(u);
    }
    console.log("Seeded universities");
}
