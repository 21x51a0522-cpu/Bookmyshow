import React, { useState, useEffect, useRef } from "react";
import { LiveActivityEvent } from "../types";
import { Activity, ChevronUp, ChevronDown, Trash2, ArrowDownCircle, Users, Radio } from "lucide-react";

interface LiveEventFeedProps {
  events: LiveActivityEvent[];
  activeViewersCount: number;
  onClear: () => void;
}

export const LiveEventFeed: React.FC<LiveEventFeedProps> = ({
  events,
  activeViewersCount,
  onClear,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [autoScroll, setAutoScroll] = useState(true);
  const [hasNewEvents, setHasNewEvents] = useState(false);
  const prevEventsLengthRef = useRef(events.length);
  const terminalBodyRef = useRef<HTMLDivElement>(null);

  // Check if new events arrived while collapsed
  useEffect(() => {
    if (!isOpen && events.length > prevEventsLengthRef.current) {
      setHasNewEvents(true);
    }
    prevEventsLengthRef.current = events.length;
  }, [events, isOpen]);

  // Handle open
  const handleToggle = () => {
    setIsOpen((prev) => {
      if (!prev) {
        setHasNewEvents(false);
      }
      return !prev;
    });
  };

  // Auto-scroll when new events arrive
  useEffect(() => {
    if (isOpen && autoScroll && terminalBodyRef.current) {
      terminalBodyRef.current.scrollTop = 0;
    }
  }, [events, isOpen, autoScroll]);

  const latestEvent = events[0] || {
    id: "init",
    timestamp: Date.now(),
    type: "system",
    message: "Cluster node online — listening for live seat locks...",
  };

  const getBadgeColor = (type: LiveActivityEvent["type"]) => {
    switch (type) {
      case "lock":
        return "bg-amber-500/20 text-amber-400 border-amber-500/40";
      case "unlock":
        return "bg-sky-500/20 text-sky-400 border-sky-500/40";
      case "booking":
        return "bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-bold";
      case "release":
        return "bg-rose-500/20 text-rose-400 border-rose-500/40";
      case "viewer":
        return "bg-purple-500/20 text-purple-400 border-purple-500/40";
      default:
        return "bg-slate-700 text-slate-300 border-slate-600";
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 font-mono select-none pointer-events-auto">
      {/* Header bar / Mini Ticker */}
      <div
        id="live-event-feed-toggle"
        onClick={handleToggle}
        className="bg-slate-950/95 border-t border-slate-800 text-slate-300 px-4 py-2 flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-900 transition-colors backdrop-blur-md shadow-2xl"
      >
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex items-center gap-1.5 px-2 py-0.5 bg-rose-500/20 border border-rose-500/30 rounded-md text-rose-400 text-[11px] font-bold shrink-0">
            <Radio className="w-3 h-3 text-rose-500 animate-pulse" />
            <span>LIVE CONCURRENCY MESH</span>
          </div>

          <div className="flex items-center gap-1 text-slate-400 text-xs shrink-0">
            <Users className="w-3 h-3 text-emerald-400" />
            <span className="text-emerald-400 font-bold">{activeViewersCount}</span>
            <span className="hidden sm:inline">viewers</span>
          </div>

          {/* Ticker message */}
          <div className="text-xs text-slate-300 truncate font-mono">
            <span className="text-slate-400 text-[10px] mr-1.5">
              [{new Date(latestEvent.timestamp).toLocaleTimeString()}]
            </span>
            <span className="text-slate-100">{latestEvent.message}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {hasNewEvents && !isOpen && (
            <span className="px-1.5 py-0.5 bg-rose-600 text-white text-[10px] font-bold rounded-full animate-bounce">
              NEW
            </span>
          )}
          <button
            aria-label={isOpen ? "Collapse Event Feed" : "Expand Event Feed"}
            className="p-1 text-slate-400 hover:text-white rounded-md transition-colors"
          >
            {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Expanded Terminal Panel */}
      {isOpen && (
        <div className="bg-slate-950/98 border-t border-slate-800 text-slate-300 max-h-64 flex flex-col backdrop-blur-xl">
          {/* Sub-toolbar */}
          <div className="px-4 py-1.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <div className="flex items-center gap-3">
              <span className="text-[11px] text-slate-400">
                Tracking atomic 90s seat holds, check-ins &amp; reservations
              </span>
            </div>
            <div className="flex items-center gap-3">
              <button
                id="toggle-auto-scroll-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setAutoScroll((v) => !v);
                }}
                className={`flex items-center gap-1 text-[11px] px-2 py-0.5 rounded border transition-colors ${
                  autoScroll
                    ? "bg-emerald-950/60 border-emerald-800 text-emerald-300"
                    : "bg-slate-800 border-slate-700 text-slate-400"
                }`}
              >
                <ArrowDownCircle className="w-3 h-3" />
                <span>Auto-scroll: {autoScroll ? "ON" : "OFF"}</span>
              </button>

              <button
                id="clear-events-feed-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onClear();
                }}
                className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-rose-400 transition-colors"
                title="Clear local feed view"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          {/* Terminal log body */}
          <div
            ref={terminalBodyRef}
            className="p-3 overflow-y-auto font-mono text-xs space-y-1.5 max-h-52 select-text"
          >
            {events.length === 0 ? (
              <div className="text-slate-400 italic text-center py-4">No events logged yet</div>
            ) : (
              events.map((evt) => (
                <div key={evt.id} className="flex items-start gap-2 leading-relaxed hover:bg-slate-900/60 px-1 py-0.5 rounded">
                  <span className="text-slate-400 text-[11px] shrink-0">
                    [{new Date(evt.timestamp).toLocaleTimeString()}]
                  </span>
                  <span
                    className={`px-1.5 py-0.2 rounded text-[10px] uppercase font-bold border shrink-0 ${getBadgeColor(
                      evt.type
                    )}`}
                  >
                    {evt.type}
                  </span>
                  <span className="text-slate-200 break-all">{evt.message}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
