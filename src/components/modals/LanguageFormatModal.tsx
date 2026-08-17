import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Movie } from "../../types";
import { X, Sparkles, Check } from "lucide-react";

interface LanguageFormatModalProps {
  isOpen: boolean;
  onClose: () => void;
  movie: Partial<Movie> & { title: string; languages?: string[]; formats?: string[] };
  onSelect: (language: string, format: string) => void;
}

export const LanguageFormatModal: React.FC<LanguageFormatModalProps> = ({
  isOpen,
  onClose,
  movie,
  onSelect,
}) => {
  const languages = movie.languages && movie.languages.length > 0 ? movie.languages : ["English", "Hindi"];
  const formats = movie.formats && movie.formats.length > 0 ? movie.formats : ["2D", "IMAX 2D"];

  const [selectedLang, setSelectedLang] = useState<string>(languages[0]);
  const [selectedFormat, setSelectedFormat] = useState<string>(formats[0]);

  useEffect(() => {
    if (languages.length > 0) setSelectedLang(languages[0]);
    if (formats.length > 0) setSelectedFormat(formats[0]);
  }, [movie.id, isOpen]);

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

  const handleProceed = () => {
    onSelect(selectedLang, selectedFormat);
  };

  return createPortal(
    <div
      id="lang-format-modal-backdrop"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn"
    >
      <div
        id="lang-format-modal-dialog"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-200 flex flex-col animate-scaleUp"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600">Select Experience</span>
            <h3 className="font-extrabold text-slate-900 text-base sm:text-lg truncate">{movie.title}</h3>
          </div>
          <button
            id="close-lang-modal-btn"
            onClick={onClose}
            aria-label="Close Language Modal"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Language Selection */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              1. Select Audio Language
            </label>
            <div className="flex flex-wrap gap-2">
              {languages.map((lang) => {
                const isSelected = selectedLang === lang;
                return (
                  <button
                    key={lang}
                    onClick={() => setSelectedLang(lang)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all ${
                      isSelected
                        ? "bg-rose-600 text-white border-rose-600 shadow-md shadow-rose-500/20"
                        : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200"
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5" />}
                    <span>{lang}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Format Selection */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              2. Select Screen Format
            </label>
            <div className="flex flex-wrap gap-2">
              {formats.map((fmt) => {
                const isSelected = selectedFormat === fmt;
                return (
                  <button
                    key={fmt}
                    onClick={() => setSelectedFormat(fmt)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all ${
                      isSelected
                        ? "bg-slate-900 text-white border-slate-900 shadow-md"
                        : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200"
                    }`}
                  >
                    {isSelected && <Sparkles className="w-3.5 h-3.5 text-amber-400" />}
                    <span>{fmt}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <div className="text-xs text-slate-500">
            Selected: <strong className="text-slate-800">{selectedLang} • {selectedFormat}</strong>
          </div>
          <button
            id="proceed-showtimes-modal-btn"
            onClick={handleProceed}
            className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md shadow-rose-500/20 transition-all active:scale-95"
          >
            Check Showtimes →
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
