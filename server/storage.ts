import { db } from "./db";
import {
  hotels, regions, priceSources, reservations,
  type Hotel, type Region, type PriceSource, type Reservation,
  type CreateHotelRequest, type CreateRegionRequest, type CreateReservationRequest,
  type ScraperStatus
} from "@shared/schema";
import { eq, ilike, inArray, desc } from "drizzle-orm";

export interface IStorage {
  // Regions
  getRegions(): Promise<Region[]>;
  getRegion(slug: string): Promise<Region | undefined>;
  getRegionById(id: number): Promise<Region | undefined>;
  createRegion(region: CreateRegionRequest): Promise<Region>;

  // Hotels
  getHotels(filters?: { regionId?: number; search?: string }): Promise<(Hotel & { prices: PriceSource[] })[]>;
  getHotel(id: number): Promise<(Hotel & { prices: PriceSource[]; region: Region }) | undefined>;
  getHotelsByIds(ids: number[]): Promise<(Hotel & { prices: PriceSource[] })[]>;
  createHotel(hotel: CreateHotelRequest): Promise<Hotel>;

  // Prices
  updatePrices(hotelId: number, prices: { source: string; price: number; url?: string }[]): Promise<void>;

  // Scraper
  getScraperStatus(): Promise<ScraperStatus>;
  updateScraperStatus(status: Partial<ScraperStatus>): Promise<void>;

  // Reservations
  getReservations(): Promise<(Reservation & { hotel: Hotel })[]>;
  createReservation(reservation: CreateReservationRequest): Promise<Reservation>;
  cancelReservation(id: number): Promise<Reservation | undefined>;
}

export class DatabaseStorage implements IStorage {
  private scraperStatus: ScraperStatus = {
    isRunning: false,
    lastRun: null,
    itemsScraped: 0,
    status: "idle"
  };

  // Regions
  async getRegions(): Promise<Region[]> {
    return await db.select().from(regions);
  }

  async getRegion(slug: string): Promise<Region | undefined> {
    const [region] = await db.select().from(regions).where(eq(regions.slug, slug));
    return region;
  }

  async getRegionById(id: number): Promise<Region | undefined> {
    const [region] = await db.select().from(regions).where(eq(regions.id, id));
    return region;
  }

  async createRegion(region: CreateRegionRequest): Promise<Region> {
    const [newRegion] = await db.insert(regions).values(region).returning();
    return newRegion;
  }

  // Hotels
  async getHotels(filters?: { regionId?: number; search?: string }): Promise<(Hotel & { prices: PriceSource[] })[]> {
    let query = db.select().from(hotels);

    if (filters?.regionId) {
      query.where(eq(hotels.regionId, filters.regionId));
    }

    if (filters?.search) {
      query.where(ilike(hotels.name, `%${filters.search}%`));
    }

    const result = await query;
    const hotelsWithPrices = await Promise.all(result.map(async (hotel) => {
      const prices = await db.select().from(priceSources).where(eq(priceSources.hotelId, hotel.id));
      return { ...hotel, prices };
    }));

    return hotelsWithPrices;
  }

  async getHotel(id: number): Promise<(Hotel & { prices: PriceSource[]; region: Region }) | undefined> {
    const [hotel] = await db.select().from(hotels).where(eq(hotels.id, id));
    if (!hotel) return undefined;

    const prices = await db.select().from(priceSources).where(eq(priceSources.hotelId, hotel.id));
    const [region] = await db.select().from(regions).where(eq(regions.id, hotel.regionId));

    return { ...hotel, prices, region };
  }

  async getHotelsByIds(ids: number[]): Promise<(Hotel & { prices: PriceSource[] })[]> {
    if (ids.length === 0) return [];
    
    const result = await db.select().from(hotels).where(inArray(hotels.id, ids));
    const hotelsWithPrices = await Promise.all(result.map(async (hotel) => {
      const prices = await db.select().from(priceSources).where(eq(priceSources.hotelId, hotel.id));
      return { ...hotel, prices };
    }));

    return hotelsWithPrices;
  }

  async createHotel(hotel: CreateHotelRequest): Promise<Hotel> {
    const [newHotel] = await db.insert(hotels).values(hotel).returning();
    return newHotel;
  }

  // Prices
  async updatePrices(hotelId: number, newPrices: { source: string; price: number; url?: string }[]): Promise<void> {
    // Basic implementation: delete old prices for these sources and insert new ones
    // In a real app, you might want to keep history
    await db.delete(priceSources).where(eq(priceSources.hotelId, hotelId));
    
    for (const p of newPrices) {
      await db.insert(priceSources).values({
        hotelId,
        sourceName: p.source,
        price: p.price,
        url: p.url
      });
    }
  }

  // Scraper
  async getScraperStatus(): Promise<ScraperStatus> {
    return this.scraperStatus;
  }

  async updateScraperStatus(status: Partial<ScraperStatus>): Promise<void> {
    this.scraperStatus = { ...this.scraperStatus, ...status };
  }

  // Reservations
  async getReservations(): Promise<(Reservation & { hotel: Hotel })[]> {
    const result = await db.select().from(reservations).orderBy(desc(reservations.createdAt));
    const reservationsWithHotels = await Promise.all(result.map(async (reservation) => {
      const [hotel] = await db.select().from(hotels).where(eq(hotels.id, reservation.hotelId));
      return { ...reservation, hotel };
    }));
    return reservationsWithHotels;
  }

  async createReservation(reservation: CreateReservationRequest): Promise<Reservation> {
    const [newReservation] = await db.insert(reservations).values(reservation).returning();
    return newReservation;
  }

  async cancelReservation(id: number): Promise<Reservation | undefined> {
    const [updated] = await db.update(reservations)
      .set({ status: 'cancelled' })
      .where(eq(reservations.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
