import React, { useState, useEffect, useRef } from "react";
import { Movie, Cinema, CinemaShowtime, Seat, OrderedFoodItem } from "../types";
import {
  ChevronLeft,
  Clock,
  AlertTriangle,
  Sparkles,
  Info,
  ShieldCheck,
  RotateCcw,
  CheckCircle2,
  Users,
  Film,
  MapPin,
  Utensils,
  CreditCard,
} from "lucide-react";

interface SeatSelectionPageProps {
  movie: Movie;
  cinema: Cinema;
  showtime: CinemaShowtime;
  selectedDate: string;
  selectedLanguage: string;
  selectedFormat: string;
  userId: string;
  onBack: () => void;
  onProceedToFood: (selectedSeats: Seat[], ticketSubtotal: number) => void;
  onProceedDirectToPayment: (selectedSeats: Seat[], ticketSubtotal: number) => void;
}

export const SeatSelectionPage: React.FC<SeatSelectionPageProps> = ({
  movie,
  cinema,
  showtime,
  selectedDate,
  selectedLanguage,
  selectedFormat,
  userId,
  onBack,
  onProceedToFood,
  onProceedDirectToPayment,
}) => {
  const [seats, setSeats] = useState<Seat[]>([]);
  const [selectedSeatIds, setSelectedSeatIds] = useState<string[]>([]);
  const [lockExpiresAt, setLockExpiresAt] = useState<number | null>(null);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(90);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [collisionWarning, setCollisionWarning] = useState<string | null>(null);
  const [activeTierFilter, setActiveTierFilter] = useState<string>("All");
  const [isLocking, setIsLocking] = useState<boolean>(false);

  // Sound effect simulation toggle (browser audio or visual beep)
  const [audioFeedback, setAudioFeedback] = useState<boolean>(true);

  // Play subtle feedback click
  const playClickSound = (type: "select" | "deselect" | "warn") => {
    if (!audioFeedback || typeof window === "undefined") return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === "select") {
        osc.frequency.setValueAtTime(580, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.08);
        osc.start();
        osc.stop(ctx.currentTime + 0.08);
      } else if (type === "deselect") {
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(280, ctx.currentTime + 0.06);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.06);
        osc.start();
        osc.stop(ctx.currentTime + 0.06);
      } else if (type === "warn") {
        osc.frequency.setValueAtTime(220, ctx.currentTime);
        osc.type = "sawtooth";
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      }
    } catch (e) {
      // AudioContext policy safe fallback
    }
  };

  // Fetch seating layout from backend
  const fetchSeatLayout = async (silent = false) => {
    try {
      if (!silent) setIsLoading(true);
      const res = await fetch("/api/event");
      if (res.ok) {
        const data = await res.json();
        setSeats(data.seats || []);

        // Check if any of our selected seats were taken by another lock
        if (selectedSeatIds.length > 0) {
          const lostSeats = data.seats.filter(
            (s: Seat) =>
              selectedSeatIds.includes(s.id) &&
              ((s.status === "locked" && s.lockedBy !== userId) || s.status === "sold")
          );
          if (lostSeats.length > 0) {
            const lostIds = lostSeats.map((s: Seat) => s.id);
            setSelectedSeatIds((prev) => prev.filter((id) => !lostIds.includes(id)));
            setCollisionWarning(
              `Seat(s) ${lostIds.join(", ")} were just grabbed by another live buyer! Your selection has been updated.`
            );
            playClickSound("warn");
          }
        }
      }
    } catch (err) {
      console.error("Failed to load seat layout:", err);
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  // Initial load + periodic polling every 2s for live concurrency
  useEffect(() => {
    fetchSeatLayout();
    const interval = setInterval(() => {
      fetchSeatLayout(true);
    }, 2000);
    return () => clearInterval(interval);
  }, [userId, selectedSeatIds]);

  // Lock timer countdown
  useEffect(() => {
    if (!lockExpiresAt) {
      setSecondsRemaining(90);
      return;
    }

    const timer = setInterval(() => {
      const diff = Math.max(0, Math.ceil((lockExpiresAt - Date.now()) / 1000));
      setSecondsRemaining(diff);

      if (diff <= 0) {
        // Lock expired
        setSelectedSeatIds([]);
        setLockExpiresAt(null);
        setCollisionWarning("Your 90-second seat hold has expired. Please re-select your preferred seats.");
        playClickSound("warn");
        fetchSeatLayout(true);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [lockExpiresAt]);

  // Seat toggle handler with atomic backend call
  const handleSeatClick = async (seat: Seat) => {
    // If sold, cannot interact
    if (seat.status === "sold") return;

    // If locked by someone else, cannot interact
    if (seat.status === "locked" && seat.lockedBy !== userId) {
      setCollisionWarning(`Seat ${seat.id} is currently locked by another customer. Choose another!`);
      playClickSound("warn");
      return;
    }

    const isCurrentlySelected = selectedSeatIds.includes(seat.id);
    let nextSelected: string[];

    if (isCurrentlySelected) {
      nextSelected = selectedSeatIds.filter((id) => id !== seat.id);
      playClickSound("deselect");
    } else {
      // Max 8 tickets per booking
      if (selectedSeatIds.length >= 8) {
        setCollisionWarning("You can select a maximum of 8 seats per booking transaction.");
        playClickSound("warn");
        return;
      }
      nextSelected = [...selectedSeatIds, seat.id];
      playClickSound("select");
    }

    setCollisionWarning(null);
    setSelectedSeatIds(nextSelected);

    if (nextSelected.length === 0) {
      // Unlock all
      try {
        await fetch("/api/lock-seats", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId,
            seatIds: [seat.id],
            action: "unlock",
          }),
        });
        setLockExpiresAt(null);
      } catch (e) {
        // quiet fallback
      }
      return;
    }

    // Atomic Lock call
    try {
      setIsLocking(true);
      const res = await fetch("/api/lock-seats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          seatIds: nextSelected,
          action: "lock",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        // Conflict!
        setCollisionWarning(data.message || data.error || "Failed to reserve seat.");
        setSelectedSeatIds(selectedSeatIds.filter((id) => id !== data.conflictingSeat));
        playClickSound("warn");
        fetchSeatLayout(true);
      } else {
        setLockExpiresAt(data.expiresAt || Date.now() + 90000);
        if (data.seats) setSeats(data.seats);
      }
    } catch (err) {
      console.error("Lock error:", err);
    } finally {
      setIsLocking(false);
    }
  };

  // Group seats by tier
  const tiers: { name: string; subtitle: string; price: number; rows: string[]; badgeColor: string }[] = [
    {
      name: "Royal Recliners",
      subtitle: "Ultra Plush 180° Motorized Recliners with In-Seat Gourmet Service",
      price: 650,
      rows: ["A", "B"],
      badgeColor: "bg-purple-100 text-purple-900 border-purple-300",
    },
    {
      name: "Prime Gold",
      subtitle: "Premium Ergonomic Gliders with Optimized Center Soundstage",
      price: 380,
      rows: ["C", "D", "E", "F", "G"],
      badgeColor: "bg-amber-100 text-amber-900 border-amber-300",
    },
    {
      name: "Classic Silver",
      subtitle: "Spacious Front Auditorium Club Seating",
      price: 240,
      rows: ["H", "I", "J", "K", "L"],
      badgeColor: "bg-slate-100 text-slate-800 border-slate-300",
    },
  ];

  // Compute selected seats & price
  const selectedSeatsObjects = seats.filter((s) => selectedSeatIds.includes(s.id));
  const ticketSubtotal = selectedSeatsObjects.reduce((sum, s) => sum + s.price, 0);

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-36">
      {/* 1. Header & Live Lock Timer Bar */}
      <div className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 sticky top-16 z-30 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Back & Movie Info */}
          <div className="flex items-center gap-3">
            <button
              id="seat-map-back-btn"
              onClick={onBack}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors shrink-0"
              title="Change Showtimes"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-black text-white text-base sm:text-lg truncate">{movie.title}</h1>
                <span className="px-2 py-0.5 bg-rose-600/30 text-rose-300 text-[10px] font-black uppercase rounded-md border border-rose-500/40">
                  {selectedFormat}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium truncate">
                {cinema.name} • {selectedDate} • {showtime.time} ({selectedLanguage})
              </p>
            </div>
          </div>

          {/* 90-Second Lock Timer Badge */}
          <div className="flex items-center gap-3 shrink-0">
            {selectedSeatIds.length > 0 ? (
              <div
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-black border transition-all ${
                  secondsRemaining < 25
                    ? "bg-rose-500/20 text-rose-400 border-rose-500/50 animate-pulse"
                    : "bg-amber-500/20 text-amber-300 border-amber-500/40"
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>Seats Locked For: {formatTimer(secondsRemaining)}</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/80 text-slate-400 text-xs font-semibold border border-slate-700">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>90s Instant Lock on Tap</span>
              </div>
            )}

            <button
              onClick={() => fetchSeatLayout()}
              title="Refresh live seating"
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. Collision Warning Alert Banner */}
      {collisionWarning && (
        <div className="max-w-4xl mx-auto px-4 mt-4 animate-fadeIn">
          <div className="p-3.5 bg-rose-950/80 border border-rose-500/60 rounded-2xl flex items-center justify-between gap-3 text-rose-200 text-xs shadow-lg">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
              <span className="font-semibold">{collisionWarning}</span>
            </div>
            <button
              onClick={() => setCollisionWarning(null)}
              className="px-2 py-1 text-[11px] font-bold bg-rose-900 hover:bg-rose-800 text-white rounded-lg transition-colors shrink-0"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* 3. Screen Curvature & Curved Stage Banner */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-8">
        <div className="relative text-center pb-8">
          {/* Curved Projection Beam Graphic */}
          <div className="w-full max-w-2xl mx-auto h-12 bg-gradient-to-b from-rose-500/20 via-sky-500/10 to-transparent rounded-t-[100px] border-t-4 border-rose-500/80 shadow-[0_-15px_35px_rgba(225,29,72,0.3)] flex items-center justify-center">
            <div className="flex items-center gap-2 text-rose-300 text-xs font-black tracking-widest uppercase">
              <Film className="w-3.5 h-3.5 text-rose-400" />
              <span>All Eyes This Way — Screen 1 (4K Laser Projection)</span>
            </div>
          </div>
        </div>

        {/* 4. Legend Strip */}
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 py-3 bg-slate-900/60 rounded-2xl border border-slate-800 text-xs text-slate-300 max-w-3xl mx-auto mb-8 shadow-inner">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-slate-800 border border-slate-700"></div>
            <span>Available</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-rose-600 text-white font-bold text-[10px] flex items-center justify-center shadow-xs">
              ✓
            </div>
            <span className="font-bold text-white">Selected by You</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-amber-500/40 border border-amber-500 text-amber-300 font-bold text-[10px] flex items-center justify-center">
              🔒
            </div>
            <span>Locked (Holding)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-slate-900 border border-slate-800 text-slate-600 text-[10px] flex items-center justify-center">
              ✕
            </div>
            <span className="text-slate-500">Booked / Sold</span>
          </div>
        </div>

        {/* 5. Seating Matrix per Tier */}
        <div className="space-y-8 max-w-4xl mx-auto overflow-x-auto pb-4">
          {tiers.map((tier) => {
            return (
              <div key={tier.name} className="space-y-3">
                {/* Tier Title Header */}
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-black text-white text-sm sm:text-base">{tier.name}</span>
                    <span className="px-2 py-0.5 bg-slate-800 text-rose-400 font-black text-xs rounded-md border border-slate-700">
                      ₹{tier.price}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 hidden sm:inline">{tier.subtitle}</span>
                </div>

                {/* Rows in this tier */}
                <div className="space-y-2 pt-1">
                  {tier.rows.map((rowLetter) => {
                    const rowSeats = seats.filter((s) => s.row === rowLetter);
                    const leftAisleSeats = rowSeats.filter((s) => s.number <= 5);
                    const centerAisleSeats = rowSeats.filter((s) => s.number > 5 && s.number <= 15);
                    const rightAisleSeats = rowSeats.filter((s) => s.number > 15);

                    const renderSeatButton = (s: Seat) => {
                      const isSelected = selectedSeatIds.includes(s.id);
                      const isLockedOther = s.status === "locked" && s.lockedBy !== userId;
                      const isSold = s.status === "sold";
                      const isRecliner = s.tier === "Royal Recliners";

                      let btnStyle = "bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300";
                      if (isSelected) {
                        btnStyle = "bg-rose-600 text-white font-black border-rose-500 shadow-md shadow-rose-600/40 scale-105";
                      } else if (isLockedOther) {
                        btnStyle = "bg-amber-500/20 border-amber-500/50 text-amber-400 cursor-not-allowed";
                      } else if (isSold) {
                        btnStyle = "bg-slate-900 border-slate-800/60 text-slate-600 cursor-not-allowed opacity-50";
                      }

                      return (
                        <button
                          key={s.id}
                          id={`seat-${s.id}`}
                          disabled={isSold}
                          onClick={() => handleSeatClick(s)}
                          title={`${s.id} • ${s.tier} (₹${s.price})`}
                          className={`relative transition-all duration-150 flex items-center justify-center rounded-lg border text-[11px] font-bold select-none cursor-pointer ${
                            isRecliner
                              ? "w-8 h-8 sm:w-9 sm:h-9 rounded-xl font-extrabold"
                              : "w-7 h-7 sm:w-8 sm:h-8"
                          } ${btnStyle}`}
                        >
                          {isSelected ? (
                            <span>{s.number}</span>
                          ) : isLockedOther ? (
                            <span className="text-[9px]">🔒</span>
                          ) : isSold ? (
                            <span className="text-[9px]">✕</span>
                          ) : (
                            <span>{s.number}</span>
                          )}
                        </button>
                      );
                    };

                    return (
                      <div key={rowLetter} className="flex items-center justify-center gap-2 sm:gap-3">
                        {/* Row letter label (left) */}
                        <span className="w-5 text-center font-black text-xs text-slate-500 select-none">
                          {rowLetter}
                        </span>

                        {/* Left Wing (1-5) */}
                        <div className="flex items-center gap-1 sm:gap-1.5">
                          {leftAisleSeats.map(renderSeatButton)}
                        </div>

                        {/* Aisle Gap Left */}
                        <div className="w-3 sm:w-6 border-b border-dashed border-slate-800/80"></div>

                        {/* Center Centerstage (6-15) */}
                        <div className="flex items-center gap-1 sm:gap-1.5">
                          {centerAisleSeats.map(renderSeatButton)}
                        </div>

                        {/* Aisle Gap Right */}
                        <div className="w-3 sm:w-6 border-b border-dashed border-slate-800/80"></div>

                        {/* Right Wing (16-20) */}
                        <div className="flex items-center gap-1 sm:gap-1.5">
                          {rightAisleSeats.map(renderSeatButton)}
                        </div>

                        {/* Row letter label (right) */}
                        <span className="w-5 text-center font-black text-xs text-slate-500 select-none">
                          {rowLetter}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 6. Sticky Floating Bottom Booking Dock */}
      <div className="fixed bottom-0 inset-x-0 z-40 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 px-4 sm:px-6 lg:px-8 py-3.5 shadow-2xl">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Selected Seat Badges & Price */}
          <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-start">
            <div>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                {selectedSeatIds.length > 0
                  ? `${selectedSeatIds.length} Seat(s) Selected`
                  : "Tap on any seat to reserve"}
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="font-black text-white text-lg sm:text-xl">₹{ticketSubtotal}</span>
                {selectedSeatIds.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {selectedSeatIds.map((id) => (
                      <span
                        key={id}
                        className="px-2 py-0.5 bg-rose-500/20 text-rose-300 font-bold text-xs rounded-md border border-rose-500/40"
                      >
                        {id}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {selectedSeatIds.length > 0 && (
              <div className="sm:hidden text-xs text-amber-400 font-bold">
                ⏱ {formatTimer(secondsRemaining)}
              </div>
            )}
          </div>

          {/* Action CTAs: Add Snacks vs Pay Directly */}
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              id="skip-to-payment-btn"
              disabled={selectedSeatIds.length === 0}
              onClick={() => onProceedDirectToPayment(selectedSeatsObjects, ticketSubtotal)}
              className="flex-1 sm:flex-initial px-4 py-3 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-200 text-xs sm:text-sm font-bold rounded-xl border border-slate-700 transition-all active:scale-95"
            >
              Skip Snacks &amp; Pay
            </button>

            <button
              id="proceed-to-fnb-btn"
              disabled={selectedSeatIds.length === 0}
              onClick={() => onProceedToFood(selectedSeatsObjects, ticketSubtotal)}
              className="flex-1 sm:flex-initial px-6 py-3 bg-rose-600 hover:bg-rose-700 disabled:bg-slate-800 disabled:text-slate-600 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-black rounded-xl shadow-lg shadow-rose-600/30 transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Utensils className="w-4 h-4 text-amber-300" />
              <span>Add Movie Bites &amp; Pay</span>
              <span>→</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
