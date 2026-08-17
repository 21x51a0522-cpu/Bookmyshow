import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AdminStats, LiveActivityEvent, Booking } from "../../types";
import { Html5QrcodeScanner } from "html5-qrcode";
import {
  X,
  Shield,
  QrCode,
  Camera,
  Activity,
  RotateCcw,
  Users,
  CheckCircle2,
  AlertCircle,
  Clock,
  TrendingUp,
  Ticket,
  Play,
  Zap,
} from "lucide-react";

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRefreshData?: () => void;
}

export const AdminPanelModal: React.FC<AdminPanelModalProps> = ({
  isOpen,
  onClose,
  onRefreshData,
}) => {
  const [activeTab, setActiveTab] = useState<"scanner" | "metrics" | "concurrency">("scanner");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [liveEvents, setLiveEvents] = useState<LiveActivityEvent[]>([]);
  const [manualTicketInput, setManualTicketInput] = useState("");
  const [scannerResult, setScannerResult] = useState<{
    status: "idle" | "success" | "warning" | "error";
    message: string;
    booking?: Booking;
  }>({ status: "idle", message: "" });

  const [isCameraActive, setIsCameraActive] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  // Fetch admin stats & events
  const loadAdminData = async () => {
    try {
      const res = await fetch("/api/admin/stats");
      if (res.ok) {
        const data = await res.json();
        setStats(data.stats);
        setLiveEvents(data.liveEvents || []);
      }
    } catch (e) {
      console.error("Admin data load error:", e);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadAdminData();
      const interval = setInterval(loadAdminData, 2500);
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  // Clean up scanner on unmount or tab switch
  useEffect(() => {
    if (!isOpen || activeTab !== "scanner" || !isCameraActive) {
      if (scannerRef.current) {
        try {
          scannerRef.current.clear();
        } catch (e) {}
        scannerRef.current = null;
      }
      return;
    }

    // Initialize Html5QrcodeScanner
    try {
      const scanner = new Html5QrcodeScanner(
        "qr-reader-container",
        {
          fps: 10,
          qrbox: { width: 220, height: 220 },
        },
        false
      );

      scanner.render(
        (decodedText) => {
          handleVerifyScannedText(decodedText);
          setIsCameraActive(false);
          scanner.clear();
        },
        (error) => {
          // ignore scan frame errors
        }
      );

      scannerRef.current = scanner;
    } catch (err) {
      console.error("Scanner init error:", err);
    }

    return () => {
      if (scannerRef.current) {
        try {
          scannerRef.current.clear();
        } catch (e) {}
        scannerRef.current = null;
      }
    };
  }, [isOpen, activeTab, isCameraActive]);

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

  // Process code from camera or text
  const handleVerifyScannedText = async (text: string) => {
    let cleanCode = text.trim();
    // In case QR payload was JSON stringified
    if (cleanCode.startsWith("{")) {
      try {
        const parsed = JSON.parse(cleanCode);
        if (parsed.ticketCode) cleanCode = parsed.ticketCode;
      } catch (e) {}
    }
    cleanCode = cleanCode.replace("#", "").toUpperCase();

    try {
      const res = await fetch("/api/admin/verify-ticket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketCode: cleanCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setScannerResult({
          status: "error",
          message: data.error || "Invalid ticket code or pass not found in database.",
        });
      } else if (data.alreadyCheckedIn) {
        setScannerResult({
          status: "warning",
          message: `ALREADY SCANNED: Ticket #${data.booking.ticketCode} was already checked in at ${new Date(
            data.booking.checkedInAt
          ).toLocaleTimeString()}.`,
          booking: data.booking,
        });
      } else {
        setScannerResult({
          status: "success",
          message: `VALID PASS: Welcome ${data.booking.customerName}! Access granted to ${data.booking.seatIds.join(
            ", "
          )}.`,
          booking: data.booking,
        });
      }
      loadAdminData();
    } catch (err) {
      setScannerResult({
        status: "error",
        message: "Failed to connect to verification server.",
      });
    }
  };

  const handleManualLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualTicketInput.trim()) return;
    handleVerifyScannedText(manualTicketInput);
    setManualTicketInput("");
  };

  // Simulation Trigger: Random Competitor Lock
  const handleSimulateLock = async () => {
    try {
      const res = await fetch("/api/admin/simulate-lock", { method: "POST" });
      const data = await res.json();
      setActionFeedback(`Simulated competitor locked seat(s) ${data.lockedSeats?.join(", ")} for 90s!`);
      setTimeout(() => setActionFeedback(null), 3000);
      loadAdminData();
      if (onRefreshData) onRefreshData();
    } catch (e) {}
  };

  // Reset all seats
  const handleResetSeats = async () => {
    if (!window.confirm("Reset all auditorium seats to 30% seeded occupancy?")) return;
    try {
      const res = await fetch("/api/admin/reset-seats", { method: "POST" });
      const data = await res.json();
      setActionFeedback("Auditorium seats successfully reset to default status.");
      setTimeout(() => setActionFeedback(null), 3000);
      loadAdminData();
      if (onRefreshData) onRefreshData();
    } catch (e) {}
  };

  return createPortal(
    <div
      id="admin-panel-modal-backdrop"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-fadeIn"
    >
      <div
        id="admin-panel-modal-dialog"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[92vh] animate-scaleUp"
      >
        {/* Header */}
        <div className="bg-slate-950 text-white p-5 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 bg-amber-950 px-2 py-0.5 rounded border border-amber-800">
                  Staff Access Only
                </span>
                <span className="text-xs text-slate-400">Multiplex Operations Console</span>
              </div>
              <h3 className="font-black text-white text-base sm:text-lg">Gate Scanner &amp; Real-time Engine</h3>
            </div>
          </div>
          <button
            id="close-admin-panel-btn"
            onClick={onClose}
            aria-label="Close Operations Console"
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-6 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            {[
              { id: "scanner", label: "Gate QR Scanner", icon: QrCode },
              { id: "metrics", label: "Live Occupancy & Revenue", icon: TrendingUp },
              { id: "concurrency", label: "Lock Engine & Event Log", icon: Activity },
            ].map((t) => {
              const Icon = t.icon;
              const isSel = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id as any)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    isSel
                      ? "bg-slate-900 text-white shadow-xs"
                      : "bg-white hover:bg-slate-200 text-slate-700 border border-slate-200"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {actionFeedback && (
            <div className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-300 animate-fadeIn">
              {actionFeedback}
            </div>
          )}
        </div>

        {/* Tab 1: Scanner */}
        {activeTab === "scanner" && (
          <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Left: Camera / QR scan module */}
            <div className="md:col-span-6 space-y-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-slate-700">Turnstile Scanner</span>
                  <button
                    onClick={() => setIsCameraActive(!isCameraActive)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-lg transition-colors"
                  >
                    <Camera className="w-3.5 h-3.5 text-rose-400" />
                    <span>{isCameraActive ? "Stop Camera" : "Launch Camera Scanner"}</span>
                  </button>
                </div>

                {isCameraActive ? (
                  <div className="rounded-xl overflow-hidden border border-slate-300 bg-black min-h-[220px]">
                    <div id="qr-reader-container" className="w-full"></div>
                  </div>
                ) : (
                  <div className="py-8 text-center bg-white rounded-xl border border-dashed border-slate-300 text-xs text-slate-500 space-y-2">
                    <QrCode className="w-8 h-8 text-slate-400 mx-auto" />
                    <p>Camera is currently off. Click Launch above or use manual code entry below.</p>
                  </div>
                )}

                {/* Manual Code Input Form */}
                <form onSubmit={handleManualLookup} className="space-y-2 pt-2 border-t border-slate-200">
                  <label className="block text-[11px] font-bold text-slate-600">Manual Ticket Code Verification</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={manualTicketInput}
                      onChange={(e) => setManualTicketInput(e.target.value.toUpperCase())}
                      placeholder="e.g. ST789ABC"
                      className="flex-1 px-3 py-1.5 text-xs font-mono font-bold uppercase border border-slate-200 rounded-lg bg-white focus:ring-1 focus:ring-rose-500"
                    />
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg transition-colors"
                    >
                      Verify Pass
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Right: Validation Result Card */}
            <div className="md:col-span-6 space-y-4">
              <span className="text-xs font-black uppercase text-slate-700 block">Gate Validation Status</span>

              {scannerResult.status === "idle" ? (
                <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200 text-slate-500 space-y-2">
                  <Ticket className="w-8 h-8 text-slate-400 mx-auto" />
                  <p className="text-xs font-medium">Ready to scan guest digital pass.</p>
                </div>
              ) : (
                <div
                  className={`p-5 rounded-2xl border space-y-3 ${
                    scannerResult.status === "success"
                      ? "bg-emerald-50 border-emerald-300 text-emerald-950"
                      : scannerResult.status === "warning"
                      ? "bg-amber-50 border-amber-300 text-amber-950"
                      : "bg-rose-50 border-rose-300 text-rose-950"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {scannerResult.status === "success" && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                    {scannerResult.status === "warning" && <AlertCircle className="w-5 h-5 text-amber-600" />}
                    {scannerResult.status === "error" && <AlertCircle className="w-5 h-5 text-rose-600" />}
                    <h4 className="font-black text-sm">{scannerResult.message}</h4>
                  </div>

                  {scannerResult.booking && (
                    <div className="p-3 bg-white/80 rounded-xl border border-slate-200/60 space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Movie:</span>
                        <strong className="text-slate-900">{scannerResult.booking.movieTitle}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Screen &amp; Seats:</span>
                        <strong className="text-rose-600 font-black">
                          Screen 1 • {scannerResult.booking.seatIds.join(", ")}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Showtime:</span>
                        <span className="font-semibold text-slate-800">{scannerResult.booking.showtime}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Guest:</span>
                        <span className="font-semibold text-slate-800">{scannerResult.booking.customerName}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Metrics */}
        {activeTab === "metrics" && stats && (
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <span className="text-[10px] font-black uppercase text-slate-400">Total Capacity</span>
                <div className="text-2xl font-black text-slate-900 mt-1">{stats.totalSeats}</div>
                <span className="text-xs text-slate-500">12 Rows (A to L)</span>
              </div>
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200">
                <span className="text-[10px] font-black uppercase text-emerald-700">Seats Sold</span>
                <div className="text-2xl font-black text-emerald-900 mt-1">{stats.seatsSold}</div>
                <span className="text-xs text-emerald-700 font-bold">{stats.occupancyRate}% Occupancy</span>
              </div>
              <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200">
                <span className="text-[10px] font-black uppercase text-amber-700">Currently Locked</span>
                <div className="text-2xl font-black text-amber-900 mt-1">{stats.seatsLocked}</div>
                <span className="text-xs text-amber-700">Holding 90s</span>
              </div>
              <div className="p-4 bg-purple-50 rounded-2xl border border-purple-200">
                <span className="text-[10px] font-black uppercase text-purple-700">Gross Box Office</span>
                <div className="text-2xl font-black text-purple-900 mt-1">₹{stats.totalRevenue.toLocaleString()}</div>
                <span className="text-xs text-purple-700">Tickets + Bites</span>
              </div>
            </div>

            {/* Occupancy Progress Bar */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>Auditorium Occupancy: {stats.occupancyRate}%</span>
                <span>{stats.seatsAvailable} Seats Open</span>
              </div>
              <div className="w-full h-3 rounded-full bg-slate-200 overflow-hidden flex">
                <div
                  className="bg-emerald-500 h-full transition-all"
                  style={{ width: `${(stats.seatsSold / stats.totalSeats) * 100}%` }}
                />
                <div
                  className="bg-amber-400 h-full transition-all"
                  style={{ width: `${(stats.seatsLocked / stats.totalSeats) * 100}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Concurrency Engine & Simulator */}
        {activeTab === "concurrency" && (
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Simulation Controls */}
            <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-black text-sm">Concurrency &amp; High-Load Simulation Tools</h4>
                  <p className="text-xs text-slate-400">
                    Test atomic seat locking, race conditions, and real-time conflict handling
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  onClick={handleSimulateLock}
                  className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Simulate Competitor Locking Seats</span>
                </button>
                <button
                  onClick={handleResetSeats}
                  className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset All Auditorium Seats</span>
                </button>
              </div>
            </div>

            {/* Real-time Event Log */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase text-slate-700">Live Engine Event Stream</span>
                <span className="text-[11px] text-slate-500">Auto-refreshing</span>
              </div>
              <div className="space-y-1.5 max-h-56 overflow-y-auto">
                {liveEvents.map((evt) => (
                  <div
                    key={evt.id}
                    className="p-2 bg-white rounded-lg border border-slate-200 text-xs flex items-center justify-between gap-2"
                  >
                    <span className="font-mono text-[10px] text-slate-400">
                      {new Date(evt.timestamp).toLocaleTimeString()}
                    </span>
                    <span className="text-slate-800 flex-1 truncate">{evt.message}</span>
                    <span className="text-[10px] font-black uppercase px-1.5 py-0.2 bg-slate-100 text-slate-600 rounded">
                      {evt.type}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};
