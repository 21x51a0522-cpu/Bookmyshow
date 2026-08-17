import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { Booking } from "../types";
import { X, Ticket, Calendar, MapPin, QrCode, CheckCircle2, AlertCircle } from "lucide-react";

interface MyBookingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  bookings: Booking[];
  onSelectBooking: (booking: Booking) => void;
}

export const MyBookingsDrawer: React.FC<MyBookingsDrawerProps> = ({
  isOpen,
  onClose,
  bookings,
  onSelectBooking,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === "undefined") return null;

  return createPortal(
    <div
      id="bookings-drawer-backdrop"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end animate-fadeIn"
    >
      <div
        id="bookings-drawer-panel"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-slate-200 animate-slideLeft"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Ticket className="w-5 h-5 text-rose-500" />
            <div>
              <h3 className="font-extrabold text-base">My Bookings</h3>
              <p className="text-[11px] text-slate-400">
                {bookings.length} verified digital pass(es)
              </p>
            </div>
          </div>
          <button
            id="close-bookings-drawer-btn"
            onClick={onClose}
            aria-label="Close Bookings Drawer"
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content list */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
          {bookings.length === 0 ? (
            <div className="text-center py-16 px-4">
              <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-500 mx-auto flex items-center justify-center mb-3">
                <Ticket className="w-8 h-8" />
              </div>
              <h4 className="font-bold text-slate-800 text-base">No Tickets Booked Yet</h4>
              <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                Explore now showing blockbusters, pick your favorite seats, and your scannable M-Tickets will appear here.
              </p>
            </div>
          ) : (
            bookings.map((b) => (
              <div
                key={b.id}
                className="p-4 rounded-2xl border border-slate-200 hover:border-rose-300 bg-white hover:shadow-md transition-all space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-black text-rose-600 tracking-wider bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
                    #{b.ticketCode}
                  </span>
                  {b.checkedIn ? (
                    <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 bg-amber-100 text-amber-800 rounded-full border border-amber-300">
                      <AlertCircle className="w-3 h-3" />
                      <span>USED / CHECKED IN</span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full border border-emerald-300">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>ACTIVE PASS</span>
                    </span>
                  )}
                </div>

                <div>
                  <h4 className="font-black text-slate-900 text-sm">{b.movieTitle}</h4>
                  <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{b.cinemaName}</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>
                      {b.date || "Today"} • {b.showtime}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <div className="text-slate-600">
                    Seats: <strong className="text-slate-900 font-bold">{b.seatIds.join(", ")}</strong>
                    <span className="text-slate-400 mx-1.5">•</span>
                    <strong className="text-slate-900">₹{b.totalAmount}</strong>
                  </div>

                  <button
                    onClick={() => {
                      onSelectBooking(b);
                      onClose();
                    }}
                    className="flex items-center gap-1 px-3 py-1 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-lg transition-colors shadow-2xs"
                  >
                    <QrCode className="w-3.5 h-3.5 text-rose-400" />
                    <span>View M-Ticket</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
