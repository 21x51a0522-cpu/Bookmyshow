import React, { useState, useEffect } from "react";
import { Movie, Cinema, CinemaShowtime } from "../types";
import { CINEMAS } from "../data/cinemasList";
import {
  ChevronLeft,
  Calendar,
  Clock,
  MapPin,
  Sparkles,
  Users,
  Film,
  Info,
  ShieldCheck,
} from "lucide-react";

interface ShowtimesPageProps {
  movie: Movie;
  selectedLanguage: string;
  selectedFormat: string;
  currentCity: string;
  onBack: () => void;
  onSelectShowtime: (selection: {
    cinema: Cinema;
    showtime: CinemaShowtime;
    date: string;
  }) => void;
}

export const ShowtimesPage: React.FC<ShowtimesPageProps> = ({
  movie,
  selectedLanguage,
  selectedFormat,
  currentCity,
  onBack,
  onSelectShowtime,
}) => {
  // Generate 7 days dates
  const [selectedDateIndex, setSelectedDateIndex] = useState(0);
  const [timingFilter, setTimingFilter] = useState<"All" | "Morning" | "Afternoon" | "Evening" | "Night">("All");

  // Simulated live viewers per slot polling
  const [slotViewers, setSlotViewers] = useState<Record<string, number>>({});

  useEffect(() => {
    const fetchPresence = async () => {
      try {
        const res = await fetch(`/api/showtimes-presence?movieId=${movie.id}`);
        if (res.ok) {
          const data = await res.json();
          if (data.simulatedViewersBySlot) {
            setSlotViewers(data.simulatedViewersBySlot);
          }
        }
      } catch (err) {
        // quiet fallback
      }
    };
    fetchPresence();
    const interval = setInterval(fetchPresence, 2000);
    return () => clearInterval(interval);
  }, [movie.id]);

  // Build 7-day date list
  const dateList = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const dayName = i === 0 ? "TODAY" : i === 1 ? "TOM" : d.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase();
    const dateNum = d.getDate();
    const monthName = d.toLocaleDateString("en-US", { month: "short" }).toUpperCase();
    const fullDateStr = `${dayName}, ${dateNum} ${monthName}`;
    return { dayName, dateNum, monthName, fullDateStr };
  });

  const selectedDate = dateList[selectedDateIndex].fullDateStr;

  // Filter cinemas by city
  const cityCinemas = CINEMAS.filter(
    (c) => c.city.toLowerCase() === currentCity.toLowerCase()
  );

  // If no cinemas match exactly, show fallback list
  const displayCinemas = cityCinemas.length > 0 ? cityCinemas : CINEMAS.slice(0, 3);

  // Filter showtime slots by timing
  const isSlotInTiming = (timeStr: string) => {
    if (timingFilter === "All") return true;
    const hour = parseInt(timeStr.split(":")[0]);
    const isPM = timeStr.includes("PM");
    const hour24 = isPM && hour !== 12 ? hour + 12 : !isPM && hour === 12 ? 0 : hour;

    if (timingFilter === "Morning") return hour24 < 12;
    if (timingFilter === "Afternoon") return hour24 >= 12 && hour24 < 16;
    if (timingFilter === "Evening") return hour24 >= 16 && hour24 < 20;
    if (timingFilter === "Night") return hour24 >= 20;
    return true;
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-28">
      {/* 1. Header Bar */}
      <div className="bg-white border-b border-slate-200 sticky top-16 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              id="showtimes-back-btn"
              onClick={onBack}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors shrink-0"
              title="Back to movie details"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-black text-slate-900 text-base sm:text-lg truncate">{movie.title}</h1>
                <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-black uppercase rounded-md border border-slate-200">
                  {movie.ageRating}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                {(movie.genre || []).join(" • ")} • {movie.duration}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="px-3 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5" />
              <span>{selectedLanguage} • {selectedFormat}</span>
            </div>
            <div className="px-3 py-1 bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-rose-600" />
              <span>{currentCity}</span>
            </div>
          </div>
        </div>

        {/* 2. 7-Day Date Strip */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 border-t border-slate-100 overflow-x-auto flex items-center gap-2">
          {dateList.map((d, idx) => {
            const isSelected = selectedDateIndex === idx;
            return (
              <button
                key={idx}
                onClick={() => setSelectedDateIndex(idx)}
                className={`flex flex-col items-center justify-center min-w-[68px] py-2 px-3 rounded-2xl transition-all shrink-0 ${
                  isSelected
                    ? "bg-rose-600 text-white shadow-md shadow-rose-500/20 font-black scale-102"
                    : "bg-slate-100 hover:bg-slate-200/80 text-slate-700 font-bold"
                }`}
              >
                <span className={`text-[10px] uppercase ${isSelected ? "text-rose-100" : "text-slate-500"}`}>
                  {d.dayName}
                </span>
                <span className="text-base sm:text-lg font-black leading-none my-0.5">{d.dateNum}</span>
                <span className={`text-[10px] ${isSelected ? "text-rose-100" : "text-slate-400"}`}>
                  {d.monthName}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Filter & Timing Strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="p-4 bg-white rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-4 shadow-xs">
          {/* Timing Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-2 shrink-0">
              Filter By Time:
            </span>
            {(["All", "Morning", "Afternoon", "Evening", "Night"] as const).map((t) => {
              const isSel = timingFilter === t;
              return (
                <button
                  key={t}
                  onClick={() => setTimingFilter(t)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                    isSel
                      ? "bg-slate-900 text-white shadow-xs"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                  }`}
                >
                  {t === "Morning" ? "Morning (<12 PM)" : t === "Afternoon" ? "Afternoon (12-4 PM)" : t === "Evening" ? "Evening (4-8 PM)" : t === "Night" ? "Night (>8 PM)" : "All Day"}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex items-center gap-4 text-xs font-semibold text-slate-500">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
              <span>Available</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span>
              <span>Fast Filling</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Cinema List & Showtimes */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-4">
        {displayCinemas.map((cinema) => {
          const visibleSlots = cinema.showtimes.filter((s) => isSlotInTiming(s.time));

          return (
            <div
              key={cinema.id}
              className="p-5 sm:p-6 bg-white rounded-3xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all space-y-4"
            >
              {/* Cinema Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-black text-slate-900 text-base sm:text-lg">{cinema.name}</h3>
                    <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                      {cinema.distance}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{cinema.address}</p>
                </div>

                {/* Amenity Tags */}
                <div className="flex flex-wrap gap-1">
                  {cinema.amenityTags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 bg-slate-50 border border-slate-200 text-slate-600 text-[10px] font-bold rounded-md"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Showtimes Pills */}
              {visibleSlots.length === 0 ? (
                <div className="py-4 text-center text-xs text-slate-400 italic">
                  No showtimes in this time window. Try selecting "All Day".
                </div>
              ) : (
                <div className="flex flex-wrap gap-3">
                  {visibleSlots.map((slot, idx) => {
                    const viewersCount = slotViewers[slot.time] || (idx === 1 ? 14 : idx === 3 ? 22 : 6);
                    const isFilling = slot.status === "filling" || slot.status === "almost_full";

                    return (
                      <button
                        key={idx}
                        id={`select-slot-${cinema.id}-${idx}`}
                        onClick={() =>
                          onSelectShowtime({
                            cinema,
                            showtime: slot,
                            date: selectedDate,
                          })
                        }
                        className={`group relative p-3 rounded-2xl border text-left transition-all active:scale-95 flex flex-col justify-between min-w-[130px] hover:shadow-md cursor-pointer ${
                          isFilling
                            ? "bg-amber-50/40 border-amber-300 hover:border-amber-500"
                            : "bg-emerald-50/30 border-emerald-200 hover:border-emerald-500"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-black text-sm text-slate-900">{slot.time}</span>
                          <span
                            className={`text-[9px] font-black uppercase px-1.5 py-0.2 rounded ${
                              isFilling ? "bg-amber-200 text-amber-900" : "bg-emerald-200 text-emerald-900"
                            }`}
                          >
                            {slot.format}
                          </span>
                        </div>

                        <div className="text-xs font-bold text-slate-600 mt-1">
                          ₹{slot.price}
                        </div>

                        {/* Live viewer presence badge on showtime slot */}
                        <div className="flex items-center gap-1 text-[10px] font-bold text-slate-500 mt-2 pt-1 border-t border-slate-200/60">
                          <span className="relative flex h-1.5 w-1.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                          </span>
                          <span>{viewersCount} viewing</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
