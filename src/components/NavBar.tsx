import React, { useState, useEffect } from "react";
import { BrandLogo } from "./BrandLogo";
import { Search, MapPin, Ticket, QrCode, Shield, Download, X, Sparkles } from "lucide-react";
import { CITIES } from "../data/cinemasList";

interface NavBarProps {
  currentCity: string;
  onCityChange: (city: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onNavigate: (route: string, params?: Record<string, any>) => void;
  bookingsCount: number;
  onOpenBookings: () => void;
  activeViewersCount: number;
}

export const NavBar: React.FC<NavBarProps> = ({
  currentCity,
  onCityChange,
  searchQuery,
  onSearchChange,
  onNavigate,
  bookingsCount,
  onOpenBookings,
  activeViewersCount,
}) => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setDeferredPrompt(null);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 min-w-0">
        {/* Left: Brand */}
        <div className="flex items-center gap-4 shrink-0">
          <BrandLogo onClick={() => onNavigate("/")} />

          {/* Live presence indicator on navbar */}
          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-200 rounded-full text-xs font-semibold text-emerald-700">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span>{activeViewersCount} live online</span>
          </div>
        </div>

        {/* Center: Search */}
        <div className="flex-1 min-w-0 max-w-lg mx-1 sm:mx-2">
          <div className={`relative flex items-center transition-all ${
            isSearchFocused ? "ring-2 ring-rose-500 rounded-xl" : ""
          }`}>
            <Search className="absolute left-3 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              id="global-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              placeholder="Search movies, genres, languages, directors or cast..."
              className="w-full pl-9 pr-8 py-2 bg-slate-100/90 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white transition-colors"
            />
            {searchQuery && (
              <button
                id="clear-search-btn"
                onClick={() => onSearchChange("")}
                className="absolute right-2.5 text-slate-400 hover:text-slate-600 p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* City Selector */}
          <div className="relative flex items-center">
            <MapPin className="w-3.5 h-3.5 text-rose-600 absolute left-2 pointer-events-none" />
            <select
              id="city-selector"
              value={currentCity}
              onChange={(e) => onCityChange(e.target.value)}
              aria-label="Select City"
              className="pl-7 pr-3 py-1.5 bg-slate-100 hover:bg-slate-200/80 border border-slate-200 text-xs sm:text-sm font-semibold text-slate-800 rounded-xl cursor-pointer focus:outline-none focus:ring-2 focus:ring-rose-500 transition-colors"
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* My Bookings Button */}
          <button
            id="my-bookings-nav-btn"
            onClick={onOpenBookings}
            className="relative flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl transition-colors active:scale-95"
            title="View saved M-Tickets"
          >
            <Ticket className="w-4 h-4 text-rose-600" />
            <span className="hidden sm:inline">My Bookings</span>
            {bookingsCount > 0 && (
              <span className="flex items-center justify-center min-w-[18px] h-[18px] px-1 bg-rose-600 text-white text-[10px] font-black rounded-full shadow-xs">
                {bookingsCount}
              </span>
            )}
          </button>

          {/* Gate Scanner */}
          <button
            id="gate-scanner-nav-btn"
            onClick={() => onNavigate("/scan")}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl transition-colors active:scale-95"
            title="Open Gate Pass Scanner"
          >
            <QrCode className="w-4 h-4 text-slate-700" />
            <span className="hidden md:inline">Scanner</span>
          </button>

          {/* Admin Dashboard */}
          <button
            id="admin-dashboard-nav-btn"
            onClick={() => onNavigate("/admin")}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl transition-colors active:scale-95"
            title="Open Live Concurrency & Booking Admin"
          >
            <Shield className="w-4 h-4 text-slate-700" />
            <span className="hidden md:inline">Admin</span>
          </button>

          {/* PWA Install Button (if available) */}
          {deferredPrompt && (
            <button
              id="pwa-install-nav-btn"
              onClick={handleInstallClick}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-white bg-slate-900 hover:bg-black rounded-xl transition-colors shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Install</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
