import { z } from "zod";
import { insertMessageSchema, serviceResultSchema } from "./schema";

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  conversations: {
    create: {
      method: 'POST' as const,
      path: '/api/conversations',
      input: z.object({}),
      responses: {
        201: z.object({ id: z.number() }),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/conversations/:id',
      responses: {
        200: z.object({
          id: z.number(),
          messages: z.array(z.object({
            role: z.string(),
            content: z.string(),
            metadata: z.any().optional(),
          })),
        }),
      },
    }
  },
  chat: {
    sendMessage: {
      method: 'POST' as const,
      path: '/api/chat',
      input: z.object({
        conversationId: z.number(),
        message: z.string(),
      }),
      responses: {
        200: z.object({
          role: z.string(),
          content: z.string(),
          metadata: z.object({
            services: z.array(serviceResultSchema).optional()
          }).optional(),
        }),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
