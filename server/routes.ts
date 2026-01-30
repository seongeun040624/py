import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { regions, hotels, priceSources } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // --- Regions ---
  app.get(api.regions.list.path, async (req, res) => {
    const regions = await storage.getRegions();
    res.json(regions);
  });

  app.get(api.regions.get.path, async (req, res) => {
    const region = await storage.getRegion(req.params.slug);
    if (!region) {
      return res.status(404).json({ message: "Region not found" });
    }
    const hotels = await storage.getHotels({ regionId: region.id });
    res.json({ ...region, hotels });
  });

  // --- Hotels ---
  app.get(api.hotels.list.path, async (req, res) => {
    const filters = api.hotels.list.input?.parse(req.query) || {};
    const hotels = await storage.getHotels(filters);
    res.json(hotels);
  });

  app.get(api.hotels.get.path, async (req, res) => {
    const hotel = await storage.getHotel(Number(req.params.id));
    if (!hotel) {
      return res.status(404).json({ message: "Hotel not found" });
    }
    res.json(hotel);
  });

  app.get(api.hotels.compare.path, async (req, res) => {
    const idsStr = req.query.ids as string;
    if (!idsStr) return res.json([]);
    
    const ids = idsStr.split(',').map(Number).filter(n => !isNaN(n));
    const hotels = await storage.getHotelsByIds(ids);
    res.json(hotels);
  });

  // --- Scraper ---
  app.get(api.scraper.status.path, async (req, res) => {
    const status = await storage.getScraperStatus();
    res.json(status);
  });

  app.post(api.scraper.trigger.path, async (req, res) => {
    const status = await storage.getScraperStatus();
    if (status.isRunning) {
      return res.status(400).json({ message: "Scraper is already running" });
    }

    // Start mock scraping process in background
    runMockScraper();

    res.json({ message: "Scraper started" });
  });

  // --- Reservations ---
  app.get(api.reservations.list.path, async (req, res) => {
    const reservations = await storage.getReservations();
    res.json(reservations);
  });

  app.post(api.reservations.create.path, async (req, res) => {
    try {
      const input = api.reservations.create.input.parse(req.body);
      const reservation = await storage.createReservation(input);
      res.status(201).json(reservation);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.reservations.cancel.path, async (req, res) => {
    const reservation = await storage.cancelReservation(Number(req.params.id));
    if (!reservation) {
      return res.status(404).json({ message: "Reservation not found" });
    }
    res.json(reservation);
  });

  return httpServer;
}

// Mock Scraper Function
async function runMockScraper() {
  await storage.updateScraperStatus({ isRunning: true, status: "running", itemsScraped: 0 });

  const hotelsList = await storage.getHotels();
  let count = 0;

  for (const hotel of hotelsList) {
    // Simulate delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // Generate random price updates
    const basePrice = Math.floor(Math.random() * 300000) + 100000;
    const sources = [
      { source: "Agoda", price: basePrice - Math.floor(Math.random() * 10000) },
      { source: "Booking.com", price: basePrice + Math.floor(Math.random() * 10000) },
      { source: "Expedia", price: basePrice + Math.floor(Math.random() * 5000) },
      { source: "Hotels.com", price: basePrice },
      { source: "Direct", price: basePrice + 20000 } // Usually more expensive? or cheaper depending on promo
    ];

    await storage.updatePrices(hotel.id, sources);
    count++;
    await storage.updateScraperStatus({ itemsScraped: count });
  }

  await storage.updateScraperStatus({ 
    isRunning: false, 
    status: "completed", 
    lastRun: new Date().toISOString() 
  });
}

// Seed Data
export async function seedDatabase() {
  const existingRegions = await storage.getRegions();
  if (existingRegions.length > 0) return;

  const seoul = await storage.createRegion({
    name: "Seoul",
    slug: "seoul",
    description: "The vibrant capital of South Korea, blending modern skyscrapers with traditional palaces.",
    imageUrl: "https://images.unsplash.com/photo-1538485399081-7191377e8241?auto=format&fit=crop&q=80&w=1600"
  });

  const busan = await storage.createRegion({
    name: "Busan",
    slug: "busan",
    description: "South Korea's large port city, known for its beaches, mountains and temples.",
    imageUrl: "https://images.unsplash.com/photo-1627916843338-348df08404a3?auto=format&fit=crop&q=80&w=1600"
  });

  const jeju = await storage.createRegion({
    name: "Jeju Island",
    slug: "jeju",
    description: "A volcanic island offering dramatic landscape of craters, lava tubes, and beaches.",
    imageUrl: "https://images.unsplash.com/photo-1548115184-bc6544d06a58?auto=format&fit=crop&q=80&w=1600"
  });

  // Seoul Hotels
  await storage.createHotel({
    regionId: seoul.id,
    name: "Grand Seoul Luxury",
    description: "Experience world-class service in the heart of Gangnam.",
    address: "123 Gangnam-daero, Seoul",
    rating: "4.8",
    mainImageUrl: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=800",
    amenities: ["Free WiFi", "Pool", "Spa", "Gym"],
    stars: 5
  });

  await storage.createHotel({
    regionId: seoul.id,
    name: "Han River View Hotel",
    description: "Breathtaking views of the Han River from every room.",
    address: "45 Yeouido-dong, Seoul",
    rating: "4.5",
    mainImageUrl: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&q=80&w=800",
    amenities: ["River View", "Restaurant", "Bar"],
    stars: 4
  });

  // Busan Hotels
  await storage.createHotel({
    regionId: busan.id,
    name: "Busan Beach Resort",
    description: "Steps away from Haeundae Beach.",
    address: "202 Haeundae-ro, Busan",
    rating: "4.7",
    mainImageUrl: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=800",
    amenities: ["Beach Access", "Pool", "Kids Club"],
    stars: 5
  });

  // Jeju Hotels
  await storage.createHotel({
    regionId: jeju.id,
    name: "Jeju Volcanic Hideaway",
    description: "Peaceful retreat surrounded by nature.",
    address: "55 Hallasan-ro, Jeju",
    rating: "4.9",
    mainImageUrl: "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&q=80&w=800",
    amenities: ["Hiking Trails", "Organic Food", "Meditation Room"],
    stars: 4
  });

  // Run initial mock scraper to populate prices
  runMockScraper();
}
