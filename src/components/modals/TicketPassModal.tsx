import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Booking } from "../../types";
import QRCode from "qrcode";
import {
  X,
  Ticket,
  CheckCircle2,
  Calendar,
  Clock,
  MapPin,
  Utensils,
  Share2,
  Download,
  AlertCircle,
  ShieldCheck,
  Sparkles,
  QrCode,
  Printer,
} from "lucide-react";

interface TicketPassModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: Booking | null;
  onCheckInTicket?: (ticketCode: string) => void;
}

export const TicketPassModal: React.FC<TicketPassModalProps> = ({
  isOpen,
  onClose,
  booking,
  onCheckInTicket,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copiedLink, setCopiedLink] = useState(false);
  const [isCheckedIn, setIsCheckedIn] = useState(false);

  useEffect(() => {
    if (booking) {
      setIsCheckedIn(booking.checkedIn);
      const payload = JSON.stringify({
        ticketCode: booking.ticketCode,
        movieTitle: booking.movieTitle,
        cinemaName: booking.cinemaName,
        showtime: booking.showtime,
        seatIds: booking.seatIds,
        customerName: booking.customerName,
        totalAmount: booking.totalAmount,
      });

      QRCode.toDataURL(payload, {
        width: 260,
        margin: 1,
        color: {
          dark: "#0F172A",
          light: "#FFFFFF",
        },
      })
        .then((url) => setQrDataUrl(url))
        .catch((err) => console.error("QR Code Error:", err));
    }
  }, [booking]);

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

  if (!isOpen || !booking || typeof document === "undefined") return null;

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(
        `🎬 ShowTime Digital Pass for ${booking.movieTitle}! Seats: ${booking.seatIds.join(", ")} at ${booking.cinemaName} (${booking.showtime}). Ticket Code: #${booking.ticketCode}`
      );
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handlePrintOrDownload = () => {
    window.print();
  };

  const handleSimulateGateCheckIn = async () => {
    if (onCheckInTicket) {
      onCheckInTicket(booking.ticketCode);
    }
    try {
      const res = await fetch("/api/admin/verify-ticket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketCode: booking.ticketCode }),
      });
      if (res.ok) {
        setIsCheckedIn(true);
      }
    } catch (e) {
      setIsCheckedIn(true);
    }
  };

  return createPortal(
    <div
      id="ticket-pass-modal-backdrop"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-fadeIn"
    >
      <div
        id="ticket-pass-modal-dialog"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[92vh] animate-scaleUp"
      >
        {/* Top Notch Header */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-rose-600 flex items-center justify-center text-white font-black shadow-md">
              <Ticket className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-rose-400">
                Official Digital M-Ticket
              </span>
              <h3 className="font-black text-base text-white truncate">Booking Confirmed!</h3>
            </div>
          </div>
          <button
            id="close-ticket-modal-btn"
            onClick={onClose}
            aria-label="Close Ticket Modal"
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Ticket Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Status Chip */}
          <div className="flex items-center justify-between bg-slate-50 p-3 rounded-2xl border border-slate-200">
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Booking Reference</span>
              <span className="font-mono text-sm font-black text-rose-600 tracking-wider">
                #{booking.ticketCode}
              </span>
            </div>
            {isCheckedIn ? (
              <span className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 bg-amber-100 text-amber-800 rounded-full border border-amber-300">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>CHECKED IN</span>
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full border border-emerald-300">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>GATE PASS ACTIVE</span>
              </span>
            )}
          </div>

          {/* Film & Showtime Details */}
          <div className="space-y-1.5">
            <h2 className="font-black text-slate-900 text-lg sm:text-xl leading-tight">
              {booking.movieTitle}
            </h2>
            <div className="flex items-center gap-1.5 text-xs text-slate-600 font-semibold">
              <MapPin className="w-3.5 h-3.5 text-rose-600 shrink-0" />
              <span className="truncate">{booking.cinemaName}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="px-2 py-0.5 bg-slate-900 text-white text-xs font-black rounded-md">
                {booking.format || "IMAX 2D"}
              </span>
              <span className="px-2 py-0.5 bg-slate-200 text-slate-800 text-xs font-bold rounded-md">
                {booking.language || "English"}
              </span>
              <span className="text-xs text-slate-700 font-bold">
                {booking.date || "Today"} • {booking.showtime}
              </span>
            </div>
          </div>

          {/* Tear-off dotted separator with circle notches */}
          <div className="relative py-2">
            <div className="border-b-2 border-dashed border-slate-300" />
            <div className="absolute -left-8 top-0.5 w-6 h-6 rounded-full bg-black/85" />
            <div className="absolute -right-8 top-0.5 w-6 h-6 rounded-full bg-black/85" />
          </div>

          {/* QR Code Block */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col items-center justify-center text-center space-y-2">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="Ticket QR Code"
                className="w-40 h-40 rounded-xl bg-white p-2 border border-slate-300 shadow-xs"
              />
            ) : (
              <div className="w-40 h-40 rounded-xl bg-slate-200 animate-pulse flex items-center justify-center">
                <QrCode className="w-12 h-12 text-slate-400" />
              </div>
            )}
            <div className="text-center space-y-0.5">
              <span className="text-[11px] font-bold text-slate-600 block">
                Scan this QR code at the cinema turnstile / usher gate
              </span>
              <span className="font-mono text-xs font-black text-slate-800 tracking-wider">
                ID: {booking.ticketCode}
              </span>
            </div>
          </div>

          {/* Seat Grid Badges */}
          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 font-bold">Reserved Seats ({booking.seatIds.length})</span>
              <span className="font-black text-slate-900">Screen 1</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {booking.seatIds.map((id) => (
                <span
                  key={id}
                  className="px-2.5 py-1 bg-rose-600 text-white font-black text-xs rounded-lg shadow-2xs"
                >
                  {id}
                </span>
              ))}
            </div>
          </div>

          {/* F&B Items if any */}
          {booking.foodItems && booking.foodItems.length > 0 && (
            <div className="p-3.5 bg-amber-50/60 rounded-2xl border border-amber-200 space-y-1.5 text-xs">
              <div className="flex items-center gap-1 font-black text-amber-900">
                <Utensils className="w-3.5 h-3.5" />
                <span>Pre-ordered F&amp;B Bites (Seat Delivery)</span>
              </div>
              {booking.foodItems.map((item) => (
                <div key={item.id} className="flex justify-between text-amber-950 font-medium">
                  <span>{item.name} × {item.quantity}</span>
                  <span className="font-bold">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>
          )}

          {/* Price & Passenger Info */}
          <div className="p-3.5 bg-slate-100 rounded-2xl border border-slate-200 space-y-1 text-xs text-slate-600">
            <div className="flex justify-between">
              <span>Guest Name:</span>
              <strong className="text-slate-900">{booking.customerName}</strong>
            </div>
            <div className="flex justify-between">
              <span>Mobile Contact:</span>
              <strong className="text-slate-900">{booking.customerPhone}</strong>
            </div>
            <div className="flex justify-between pt-1 border-t border-slate-200 font-black text-slate-900 text-sm">
              <span>Total Paid:</span>
              <span className="text-rose-600">₹{booking.totalAmount}</span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <button
              id="share-pass-btn"
              onClick={handleShare}
              className="flex-1 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{copiedLink ? "Details Copied!" : "Share Pass"}</span>
            </button>

            <button
              id="print-pass-btn"
              onClick={handlePrintOrDownload}
              className="flex-1 py-2.5 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-xs"
            >
              <Printer className="w-3.5 h-3.5 text-rose-400" />
              <span>Print / PDF</span>
            </button>
          </div>

          {!isCheckedIn && (
            <button
              id="gate-simulate-checkin-btn"
              onClick={handleSimulateGateCheckIn}
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all active:scale-95 flex items-center justify-center gap-1.5 shadow-xs"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Simulate Gate Turnstile Entry (Check-in Pass)</span>
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
