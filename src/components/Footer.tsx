import React from "react";
import { BrandLogo } from "./BrandLogo";
import { ShieldCheck, Ticket, QrCode, Sparkles, Zap } from "lucide-react";

interface FooterProps {
  onNavigate: (route: string) => void;
  onOpenBookings: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenBookings }) => {
  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 mt-20 pt-12 pb-24 sm:pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-slate-800">
          {/* Brand Col */}
          <div className="space-y-3">
            <BrandLogo size="md" onClick={() => onNavigate("/")} />
            <p className="text-xs text-slate-400 leading-relaxed">
              Real-time movie ticket booking engine featuring 90-second atomic seat locks, digital QR passes, live venue concurrency, and gate check-in systems.
            </p>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-800/80 border border-slate-700 text-[11px] font-semibold text-emerald-400 rounded-lg">
              <Zap className="w-3 h-3 text-emerald-400" />
              <span>PWA Ready &amp; In-Memory Fast</span>
            </div>
          </div>

          {/* Quick Nav */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Quick Navigation</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button id="footer-movies-btn" onClick={() => onNavigate("/")} className="hover:text-white transition-colors">
                  Now Showing Films
                </button>
              </li>
              <li>
                <button id="footer-bookings-btn" onClick={onOpenBookings} className="hover:text-white transition-colors">
                  My Bookings &amp; Passes
                </button>
              </li>
              <li>
                <button id="footer-scanner-btn" onClick={() => onNavigate("/scan")} className="hover:text-white transition-colors">
                  Auditorium Gate Scanner
                </button>
              </li>
              <li>
                <button id="footer-admin-btn" onClick={() => onNavigate("/admin")} className="hover:text-white transition-colors">
                  Admin Live Console
                </button>
              </li>
            </ul>
          </div>

          {/* Technology & Guarantees */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Platform Guarantees</h4>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center gap-1.5 text-slate-300">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>100% Collision-Free Seat Locking</span>
              </li>
              <li className="flex items-center gap-1.5 text-slate-300">
                <Ticket className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span>Instant Offline Scannable QR Pass</span>
              </li>
              <li className="flex items-center gap-1.5 text-slate-300">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>Zero Booking Duplicate Verification</span>
              </li>
            </ul>
          </div>

          {/* Legal / Disclaimer Notice */}
          <div>
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3">Demo Disclosure</h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              ShowTime PRO is an interactive booking flow showcase inspired by modern Indian ticketing UI architecture. Film titles, imagery, and theater metadata are used strictly for demo realism.
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} ShowTime PRO Ticketing Engine. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1 text-slate-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
              Live Concurrency Mesh Active
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
