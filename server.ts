import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

interface Seat {
  id: string;
  row: string;
  number: number;
  tier: "Royal Recliners" | "Prime Gold" | "Classic Silver";
  price: number;
  status: "available" | "locked" | "sold";
  lockedBy: string | null;
  lockedAt: number | null;
  soldTo?: string;
}

interface Booking {
  id: string;
  eventId?: string;
  movieTitle?: string;
  cinemaName?: string;
  cinemaLocation?: string;
  showtime?: string;
  date?: string;
  language?: string;
  format?: string;
  seatIds: string[];
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  createdAt: number;
  ticketCode: string;
  checkedIn: boolean;
  checkedInAt?: number;
  totalAmount: number;
  ticketSubtotal?: number;
  foodSubtotal?: number;
  convenienceFee?: number;
  discountAmount?: number;
  promoCode?: string;
  paymentMethod?: string;
  foodItems?: { id: string; name: string; quantity: number; price: number }[];
  todayBookingCount?: number;
}

interface LiveActivityEvent {
  id: string;
  timestamp: number;
  type: "lock" | "unlock" | "booking" | "viewer" | "release" | "system";
  message: string;
  details?: Record<string, any>;
}

interface ViewerPresence {
  lastSeen: number;
  route: string;
  movieId?: string;
  cinemaId?: string;
  showtime?: string;
}

// In-Memory Data Stores
const ROWS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"];
const SEATS_PER_ROW = 20;

let seats: Seat[] = [];
let bookings: Booking[] = [];
let liveEvents: LiveActivityEvent[] = [];
const viewers: Record<string, ViewerPresence> = {};

function getTierAndPrice(row: string): { tier: "Royal Recliners" | "Prime Gold" | "Classic Silver"; price: number } {
  if (row === "A" || row === "B") {
    return { tier: "Royal Recliners", price: 650 };
  } else if (["C", "D", "E", "F", "G"].includes(row)) {
    return { tier: "Prime Gold", price: 380 };
  } else {
    return { tier: "Classic Silver", price: 240 };
  }
}

function initSeats(seedPercentage = 0.3) {
  seats = [];
  const demoBuyers = ["Rahul S.", "Priya M.", "Aditya K.", "Neha V.", "Vikram R.", "Ananya G.", "Siddharth T.", "Rhea P."];

  for (const row of ROWS) {
    const { tier, price } = getTierAndPrice(row);
    for (let num = 1; num <= SEATS_PER_ROW; num++) {
      const id = `${row}${num}`;
      let status: "available" | "locked" | "sold" = "available";
      let soldTo: string | undefined = undefined;

      // Seed roughly seedPercentage seats as sold (more in center rows)
      const centerFactor = (["C", "D", "E", "F", "G"].includes(row) && num >= 6 && num <= 15) ? 0.45 : seedPercentage;
      if (Math.random() < centerFactor) {
        status = "sold";
        soldTo = demoBuyers[Math.floor(Math.random() * demoBuyers.length)];
      }

      seats.push({
        id,
        row,
        number: num,
        tier,
        price,
        status,
        lockedBy: null,
        lockedAt: null,
        soldTo,
      });
    }
  }
}

function addLiveEvent(type: LiveActivityEvent["type"], message: string, details?: Record<string, any>) {
  const event: LiveActivityEvent = {
    id: "evt_" + Math.random().toString(36).substring(2, 9) + "_" + Date.now(),
    timestamp: Date.now(),
    type,
    message,
    details,
  };
  liveEvents.unshift(event);
  if (liveEvents.length > 50) {
    liveEvents = liveEvents.slice(0, 50);
  }
  return event;
}

function cleanupExpiredLocks() {
  const now = Date.now();
  const expiredThreshold = now - 90 * 1000; // 90 seconds lock window
  let releasedCount = 0;
  const releasedSeatIds: string[] = [];

  for (const seat of seats) {
    if (seat.status === "locked" && seat.lockedAt && seat.lockedAt < expiredThreshold) {
      seat.status = "available";
      seat.lockedBy = null;
      seat.lockedAt = null;
      releasedCount++;
      releasedSeatIds.push(seat.id);
    }
  }

  if (releasedCount > 0) {
    addLiveEvent("release", `Released ${releasedCount} expired seat lock(s) [${releasedSeatIds.slice(0, 4).join(", ")}${releasedSeatIds.length > 4 ? "..." : ""}] back to available`);
  }
}

function cleanupViewers() {
  const now = Date.now();
  const threshold = now - 5000; // 5 seconds expiry
  for (const [id, viewer] of Object.entries(viewers)) {
    if (viewer.lastSeen < threshold) {
      delete viewers[id];
    }
  }
}

function getActiveViewersCount(): number {
  cleanupViewers();
  return Math.max(1, Object.keys(viewers).length);
}

function generateTicketCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "ST";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

function calculateTodayBookingCount(movieTitle?: string): number {
  const baseSeededCount = 142; // realistic starting demo baseline
  if (!movieTitle) return baseSeededCount + bookings.length;
  const matchingBookings = bookings.filter(b => 
    b.movieTitle && b.movieTitle.toLowerCase().includes(movieTitle.toLowerCase().trim())
  ).length;
  return baseSeededCount + (matchingBookings * 2) + (movieTitle.length * 3);
}

// Initial bootstrap
initSeats(0.3);
addLiveEvent("system", "CONCURRENCY ENGINE ONLINE — Cluster node primary initialized");
addLiveEvent("system", "Real-time 90s atomic seat locking & presence mesh active");
addLiveEvent("booking", "Demo session ready — Screen 1 live seating map online");

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());

  // Heartbeat endpoint
  app.post("/api/heartbeat", (req, res) => {
    const { viewerId, route, movieId, cinemaId, showtime } = req.body || {};
    cleanupExpiredLocks();
    
    if (viewerId) {
      const isNew = !viewers[viewerId];
      viewers[viewerId] = {
        lastSeen: Date.now(),
        route: route || "/",
        movieId,
        cinemaId,
        showtime,
      };
      if (isNew && Object.keys(viewers).length > 1) {
        addLiveEvent("viewer", `New live viewer connected on ${route || "catalog"}`);
      }
    }

    const activeViewersCount = getActiveViewersCount();
    
    // Per slot & cinema slot counts for flavor
    const slotPresence: Record<string, number> = {};
    const cinemaSlotPresence: Record<string, number> = {};

    for (const v of Object.values(viewers)) {
      if (v.showtime) {
        slotPresence[v.showtime] = (slotPresence[v.showtime] || 0) + 1;
      }
      if (v.cinemaId && v.showtime) {
        const key = `${v.cinemaId}_${v.showtime}`;
        cinemaSlotPresence[key] = (cinemaSlotPresence[key] || 0) + 1;
      }
    }

    res.json({
      activeViewersCount,
      baseMovieCount: 14,
      slotPresence,
      cinemaSlotPresence,
      liveEvents: liveEvents.slice(0, 30),
    });
  });

  // Live events feed
  app.get("/api/live-events", (req, res) => {
    cleanupExpiredLocks();
    res.json({
      liveEvents: liveEvents.slice(0, 30),
      activeViewersCount: getActiveViewersCount(),
    });
  });

  // Showtimes presence
  app.get("/api/showtimes-presence", (req, res) => {
    cleanupExpiredLocks();
    const movieId = req.query.movieId as string;
    const count = getActiveViewersCount();
    res.json({
      movieId,
      activeViewersCount: count,
      simulatedViewersBySlot: {
        "09:30 AM": Math.max(2, Math.floor(count * 0.8)),
        "12:45 PM": Math.max(5, Math.floor(count * 1.6) + 3),
        "04:15 PM": Math.max(8, Math.floor(count * 2.2) + 7),
        "07:30 PM": Math.max(12, Math.floor(count * 3.1) + 14),
        "10:45 PM": Math.max(4, Math.floor(count * 1.2) + 4),
      },
    });
  });

  // Full Seat Map Event
  app.get("/api/event", (req, res) => {
    cleanupExpiredLocks();
    const sold = seats.filter(s => s.status === "sold").length;
    const locked = seats.filter(s => s.status === "locked").length;
    const available = seats.length - sold - locked;

    res.json({
      event: {
        id: "screen-1-main",
        name: "Screen 1 — Main Auditorium",
        totalSeats: seats.length,
        basePrice: 500,
      },
      seats,
      activeViewersCount: getActiveViewersCount(),
      liveEvents: liveEvents.slice(0, 30),
      stats: {
        totalSeats: seats.length,
        seatsSold: sold,
        seatsAvailable: available,
        seatsLocked: locked,
        totalRevenue: sold * 420 + bookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0),
        occupancyRate: Math.round((sold / seats.length) * 100),
      },
    });
  });

  // Atomic Lock Seats
  app.post("/api/lock-seats", (req, res) => {
    cleanupExpiredLocks();
    const { userId, seatIds, action } = req.body || {};

    if (!userId || !Array.isArray(seatIds) || seatIds.length === 0) {
      return res.status(400).json({ error: "userId and seatIds array required" });
    }

    if (action === "unlock") {
      const unlockedIds: string[] = [];
      for (const id of seatIds) {
        const seat = seats.find(s => s.id === id);
        if (seat && seat.status === "locked" && seat.lockedBy === userId) {
          seat.status = "available";
          seat.lockedBy = null;
          seat.lockedAt = null;
          unlockedIds.push(id);
        }
      }
      if (unlockedIds.length > 0) {
        addLiveEvent("unlock", `User released hold on seat(s) ${unlockedIds.join(", ")}`);
      }
      return res.json({
        success: true,
        lockedSeatIds: [],
        seats,
        liveEvents: liveEvents.slice(0, 30),
      });
    }

    // Action === "lock"
    // Verify each seat is available or already locked by this exact userId
    for (const id of seatIds) {
      const seat = seats.find(s => s.id === id);
      if (!seat) {
        return res.status(404).json({ error: `Seat ${id} does not exist` });
      }
      if (seat.status === "sold") {
        return res.status(409).json({
          error: `Seat ${id} is already sold!`,
          message: `Seat ${id} was just purchased by another guest!`,
          conflictingSeat: id,
        });
      }
      if (seat.status === "locked" && seat.lockedBy !== userId) {
        return res.status(409).json({
          error: `Seat ${id} was just taken by another user!`,
          message: `Seat ${id} is currently locked by another customer. Please choose a different seat.`,
          conflictingSeat: id,
        });
      }
    }

    // Atomic lock assignment
    const now = Date.now();
    const lockedIds: string[] = [];
    for (const id of seatIds) {
      const seat = seats.find(s => s.id === id)!;
      seat.status = "locked";
      seat.lockedBy = userId;
      seat.lockedAt = now;
      lockedIds.push(id);
    }

    addLiveEvent("lock", `User locked ${lockedIds.length} seat(s) [${lockedIds.join(", ")}] (90s lock window)`);

    res.json({
      success: true,
      lockedSeatIds: lockedIds,
      expiresAt: now + 90 * 1000,
      seats,
      liveEvents: liveEvents.slice(0, 30),
    });
  });

  // Confirm Booking
  app.post("/api/confirm-booking", (req, res) => {
    cleanupExpiredLocks();
    const {
      userId,
      seatIds,
      customerName,
      customerPhone,
      customerEmail,
      movieTitle,
      cinemaName,
      cinemaLocation,
      showtime,
      date,
      language,
      format,
      foodItems,
      ticketSubtotal,
      foodSubtotal,
      discountAmount,
      promoCode,
      paymentMethod,
      totalAmount,
    } = req.body || {};

    if (!customerName || !customerPhone || !Array.isArray(seatIds) || seatIds.length === 0) {
      return res.status(400).json({ error: "Missing required booking details" });
    }

    // Verify lock ownership server-side
    for (const id of seatIds) {
      const seat = seats.find(s => s.id === id);
      if (!seat) {
        return res.status(404).json({ error: `Seat ${id} not found` });
      }
      if (seat.status === "sold") {
        return res.status(409).json({ error: `Seat ${id} is already sold` });
      }
      if (seat.status === "locked" && seat.lockedBy && seat.lockedBy !== userId) {
        return res.status(409).json({ error: `Seat ${id} is locked by another customer` });
      }
    }

    // Flip seats to sold
    for (const id of seatIds) {
      const seat = seats.find(s => s.id === id)!;
      seat.status = "sold";
      seat.lockedBy = null;
      seat.lockedAt = null;
      seat.soldTo = customerName;
    }

    const ticketCode = generateTicketCode();
    const bookingId = "bk_" + Math.random().toString(36).substring(2, 9) + "_" + Date.now();
    const todayBookingCount = calculateTodayBookingCount(movieTitle);

    const booking: Booking = {
      id: bookingId,
      ticketCode,
      movieTitle: movieTitle || "Deadpool & Wolverine",
      cinemaName: cinemaName || "PVR INOX Palladium",
      cinemaLocation: cinemaLocation || "Lower Parel, Mumbai",
      showtime: showtime || "07:30 PM",
      date: date || "Today",
      language: language || "English",
      format: format || "IMAX 3D",
      seatIds,
      customerName,
      customerPhone,
      customerEmail: customerEmail || "",
      createdAt: Date.now(),
      checkedIn: false,
      totalAmount: totalAmount || (seatIds.length * 500),
      ticketSubtotal: ticketSubtotal || (seatIds.length * 500),
      foodSubtotal: foodSubtotal || 0,
      convenienceFee: Math.round((ticketSubtotal || (seatIds.length * 500)) * 0.08),
      discountAmount: discountAmount || 0,
      promoCode: promoCode || "",
      paymentMethod: paymentMethod || "UPI",
      foodItems: foodItems || [],
      todayBookingCount,
    };

    bookings.unshift(booking);

    addLiveEvent(
      "booking",
      `TICKET CONFIRMED #${ticketCode}: ${customerName} booked ${seatIds.length} seat(s) [${seatIds.join(", ")}] for "${booking.movieTitle}"`,
      { ticketCode, amount: booking.totalAmount, seats: seatIds }
    );

    res.json({
      success: true,
      booking,
      todayBookingCount,
      seats,
      liveEvents: liveEvents.slice(0, 30),
    });
  });

  // Movie Stats Endpoint
  app.get("/api/movie-stats", (req, res) => {
    const movieTitle = req.query.movieTitle as string;
    const todayBookingCount = calculateTodayBookingCount(movieTitle);
    res.json({ todayBookingCount });
  });

  // Gate Scanner Endpoint (consistent path /api/scan-ticket)
  app.post("/api/scan-ticket", (req, res) => {
    const { ticketCode } = req.body || {};
    if (!ticketCode) {
      return res.status(400).json({ status: "INVALID", message: "Ticket code is required" });
    }

    const cleanCode = ticketCode.toString().trim().toUpperCase();
    const booking = bookings.find(b => b.ticketCode.toUpperCase() === cleanCode);

    if (!booking) {
      return res.json({
        status: "INVALID",
        ticketCode: cleanCode,
        message: `Ticket code #${cleanCode} not found in verified registry.`,
      });
    }

    if (booking.checkedIn) {
      return res.json({
        status: "ALREADY_USED",
        ticketCode: cleanCode,
        booking,
        message: `Ticket #${cleanCode} was ALREADY CHECKED IN at ${new Date(booking.checkedInAt || booking.createdAt).toLocaleTimeString()}! Entry denied.`,
      });
    }

    // Valid scan -> mark checkedIn
    booking.checkedIn = true;
    booking.checkedInAt = Date.now();

    addLiveEvent("system", `GATE SCANNER: Ticket #${cleanCode} verified & checked in for ${booking.customerName} (${booking.seatIds.join(", ")})`);

    res.json({
      status: "VALID",
      ticketCode: cleanCode,
      booking,
      message: `TICKET VALID! Welcome ${booking.customerName}. Seats: ${booking.seatIds.join(", ")} | Auditorium Screen 1`,
    });
  });

  // Admin Stats Endpoint
  app.get("/api/admin/stats", (req, res) => {
    cleanupExpiredLocks();
    const sold = seats.filter(s => s.status === "sold").length;
    const locked = seats.filter(s => s.status === "locked").length;
    const available = seats.length - sold - locked;
    const totalRevenue = bookings.reduce((sum, b) => sum + (b.totalAmount || 0), sold * 450);

    res.json({
      stats: {
        totalSeats: seats.length,
        seatsSold: sold,
        seatsAvailable: available,
        seatsLocked: locked,
        totalRevenue,
        occupancyRate: Math.round((sold / seats.length) * 100),
      },
      recentBookings: bookings.slice(0, 20),
      bookings,
      activeViewersCount: getActiveViewersCount(),
    });
  });

  // Admin Reset
  app.post("/api/admin/reset", (req, res) => {
    bookings = [];
    initSeats(0); // 0% sold
    addLiveEvent("system", "ADMIN RESET: All seats wiped & cleared to 0% capacity, booking logs cleared");
    res.json({ success: true, message: "System state reset successfully" });
  });

  // Admin Reseed
  app.post("/api/admin/reseed", (req, res) => {
    initSeats(0.3); // 30% sold, keep bookings
    addLiveEvent("system", "ADMIN RESEED: Seated ~30% realistic demo crowd across Screen 1");
    res.json({ success: true, message: "Seats reseeded to ~30% capacity" });
  });

  // Bookings list for current session hydration
  app.get("/api/bookings", (req, res) => {
    res.json({ bookings });
  });

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: Date.now() });
  });

  // Vite middleware in dev or static files in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ShowTime server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
