import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// === TABLE DEFINITIONS ===

export const regions = pgTable("regions", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(), // e.g., "Seoul", "Busan", "Jeju"
  slug: text("slug").notNull().unique(),
  description: text("description"),
  imageUrl: text("image_url").notNull(),
});

export const hotels = pgTable("hotels", {
  id: serial("id").primaryKey(),
  regionId: integer("region_id").notNull(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  address: text("address").notNull(),
  rating: text("rating"), // e.g., "4.5", "5.0"
  mainImageUrl: text("main_image_url").notNull(),
  images: text("images").array(), // Additional images
  amenities: text("amenities").array(),
  stars: integer("stars").default(4),
  createdAt: timestamp("created_at").defaultNow(),
});

export const priceSources = pgTable("price_sources", {
  id: serial("id").primaryKey(),
  hotelId: integer("hotel_id").notNull(),
  sourceName: text("source_name").notNull(), // e.g., "Agoda", "Expedia", "Official Site"
  price: integer("price").notNull(), // Price in KRW
  currency: text("currency").default("KRW"),
  url: text("url"), // Link to booking page
  lastUpdated: timestamp("last_updated").defaultNow(),
});

// === RELATIONS ===

export const hotelsRelations = relations(hotels, ({ one, many }) => ({
  region: one(regions, {
    fields: [hotels.regionId],
    references: [regions.id],
  }),
  prices: many(priceSources),
}));

export const regionsRelations = relations(regions, ({ many }) => ({
  hotels: many(hotels),
}));

export const priceSourcesRelations = relations(priceSources, ({ one }) => ({
  hotel: one(hotels, {
    fields: [priceSources.hotelId],
    references: [hotels.id],
  }),
}));

export const reservations = pgTable("reservations", {
  id: serial("id").primaryKey(),
  hotelId: integer("hotel_id").notNull(),
  guestName: text("guest_name").notNull(),
  guestEmail: text("guest_email").notNull(),
  checkIn: text("check_in").notNull(),
  checkOut: text("check_out").notNull(),
  guests: integer("guests").default(1),
  totalPrice: integer("total_price").notNull(),
  sourceName: text("source_name"),
  status: text("status").default("confirmed"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const reservationsRelations = relations(reservations, ({ one }) => ({
  hotel: one(hotels, {
    fields: [reservations.hotelId],
    references: [hotels.id],
  }),
}));

// === BASE SCHEMAS ===
export const insertRegionSchema = createInsertSchema(regions);
export const insertHotelSchema = createInsertSchema(hotels);
export const insertPriceSourceSchema = createInsertSchema(priceSources);
export const insertReservationSchema = createInsertSchema(reservations).omit({ id: true, createdAt: true });

// === EXPLICIT API CONTRACT TYPES ===

export type Region = typeof regions.$inferSelect;
export type Hotel = typeof hotels.$inferSelect;
export type PriceSource = typeof priceSources.$inferSelect;
export type Reservation = typeof reservations.$inferSelect;
export type CreateReservationRequest = z.infer<typeof insertReservationSchema>;

// Request types
export type CreateRegionRequest = z.infer<typeof insertRegionSchema>;
export type CreateHotelRequest = z.infer<typeof insertHotelSchema>;

// Response types (Composed)
export type HotelWithPrices = Hotel & { prices: PriceSource[] };
export type RegionWithHotels = Region & { hotels: Hotel[] };

// Search/Filter Params
export interface HotelSearchParams {
  region?: string; // slug
  minPrice?: number;
  maxPrice?: number;
  keyword?: string;
}

// Scraper Status (Mocked for now)
export interface ScraperStatus {
  isRunning: boolean;
  lastRun: string | null;
  itemsScraped: number;
  status: "idle" | "running" | "completed" | "failed";
}
