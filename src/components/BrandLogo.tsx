import React from "react";
import { Film } from "lucide-react";

interface BrandLogoProps {
  className?: string;
  onClick?: () => void;
  size?: "sm" | "md" | "lg";
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = "", onClick, size = "md" }) => {
  const isSm = size === "sm";
  const isLg = size === "lg";

  return (
    <div
      id="brand-logo-btn"
      onClick={onClick}
      className={`inline-flex items-center gap-2 cursor-pointer select-none group transition-transform active:scale-95 ${className}`}
    >
      <div className={`flex items-center justify-center rounded-xl bg-gradient-to-tr from-rose-600 to-rose-500 text-white shadow-md shadow-rose-500/20 group-hover:shadow-rose-500/40 transition-all ${
        isSm ? "w-7 h-7" : isLg ? "w-11 h-11" : "w-9 h-9"
      }`}>
        <Film className={isSm ? "w-4 h-4" : isLg ? "w-6 h-6" : "w-5 h-5"} />
      </div>
      <div className="flex items-center tracking-tight">
        <span className={`font-black text-slate-900 tracking-tighter ${isSm ? "text-lg" : isLg ? "text-2xl" : "text-xl"}`}>
          SHOW
        </span>
        <span className={`font-black text-rose-600 tracking-tighter ${isSm ? "text-lg" : isLg ? "text-2xl" : "text-xl"}`}>
          TIME
        </span>
        <span className="ml-1.5 px-1.5 py-0.5 text-[10px] font-black uppercase tracking-wider bg-slate-900 text-rose-400 rounded-md shadow-xs">
          PRO
        </span>
      </div>
    </div>
  );
};
