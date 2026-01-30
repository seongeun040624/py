import { z } from 'zod';
import { insertHotelSchema, insertRegionSchema, hotels, regions, priceSources } from './schema';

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

import { insertReservationSchema, reservations } from './schema';

export const api = {
  regions: {
    list: {
      method: 'GET' as const,
      path: '/api/regions',
      responses: {
        200: z.array(z.custom<typeof regions.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/regions/:slug',
      responses: {
        200: z.custom<typeof regions.$inferSelect & { hotels: typeof hotels.$inferSelect[] }>(),
        404: errorSchemas.notFound,
      },
    }
  },
  hotels: {
    list: {
      method: 'GET' as const,
      path: '/api/hotels',
      input: z.object({
        regionId: z.coerce.number().optional(),
        search: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof hotels.$inferSelect & { prices: typeof priceSources.$inferSelect[] }>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/hotels/:id',
      responses: {
        200: z.custom<typeof hotels.$inferSelect & { prices: typeof priceSources.$inferSelect[]; region: typeof regions.$inferSelect }>(),
        404: errorSchemas.notFound,
      },
    },
    compare: {
      method: 'GET' as const,
      path: '/api/hotels/compare', // Expects query param ?ids=1,2,3
      responses: {
        200: z.array(z.custom<typeof hotels.$inferSelect & { prices: typeof priceSources.$inferSelect[] }>()),
      },
    }
  },
  scraper: {
    status: {
      method: 'GET' as const,
      path: '/api/scraper/status',
      responses: {
        200: z.object({
          isRunning: z.boolean(),
          lastRun: z.string().nullable(),
          itemsScraped: z.number(),
          status: z.enum(["idle", "running", "completed", "failed"]),
        }),
      },
    },
    trigger: {
      method: 'POST' as const,
      path: '/api/scraper/trigger',
      responses: {
        200: z.object({ message: z.string() }),
      },
    }
  },
  reservations: {
    list: {
      method: 'GET' as const,
      path: '/api/reservations',
      responses: {
        200: z.array(z.custom<typeof reservations.$inferSelect & { hotel: typeof hotels.$inferSelect }>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/reservations',
      input: insertReservationSchema,
      responses: {
        201: z.custom<typeof reservations.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    cancel: {
      method: 'DELETE' as const,
      path: '/api/reservations/:id',
      responses: {
        200: z.custom<typeof reservations.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    }
  }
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
