
import { z } from 'zod';
import { insertProfileSchema, users, profiles, universities, userUniversities, todos } from './schema';

export const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/login',
      input: z.object({ username: z.string().min(1) }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        201: z.custom<typeof users.$inferSelect>(), // Created
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/logout',
      responses: {
        200: z.object({ success: z.boolean() }),
      },
    },
    me: {
      method: 'GET' as const,
      path: '/api/me',
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: z.object({ message: z.string() }),
      },
    }
  },
  profile: {
    get: {
      method: 'GET' as const,
      path: '/api/profile',
      responses: {
        200: z.custom<typeof profiles.$inferSelect | null>(),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/profile',
      input: insertProfileSchema,
      responses: {
        200: z.custom<typeof profiles.$inferSelect>(),
      },
    },
  },
  universities: {
    list: {
      method: 'GET' as const,
      path: '/api/universities',
      responses: {
        200: z.array(z.custom<typeof universities.$inferSelect>()),
      },
    },
  },
  userUniversities: {
    list: {
      method: 'GET' as const,
      path: '/api/user/universities',
      responses: {
        200: z.array(z.custom<typeof userUniversities.$inferSelect & { university: typeof universities.$inferSelect }>()),
      },
    },
    action: {
      method: 'POST' as const,
      path: '/api/user/universities',
      input: z.object({ universityId: z.number(), status: z.enum(['shortlisted', 'locked']) }),
      responses: {
        200: z.custom<typeof userUniversities.$inferSelect>(),
        400: z.object({ message: z.string() }),
      },
    },
  },
  todos: {
    list: {
      method: 'GET' as const,
      path: '/api/todos',
      responses: {
        200: z.array(z.custom<typeof todos.$inferSelect>()),
      },
    },
    toggle: {
      method: 'PATCH' as const,
      path: '/api/todos/:id/toggle',
      responses: {
        200: z.custom<typeof todos.$inferSelect>(),
      },
    },
    generate: {
      method: 'POST' as const,
      path: '/api/todos/generate',
      responses: {
        200: z.array(z.custom<typeof todos.$inferSelect>()),
      },
    }
  },
};

// Helper to build URLs with params
export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url = url.replace(`:${key}`, String(value));
    });
  }
  return url;
}
