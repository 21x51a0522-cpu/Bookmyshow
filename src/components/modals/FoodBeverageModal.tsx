import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { FOOD_ITEMS } from "../../data/foodItems";
import { OrderedFoodItem } from "../../types";
import { X, Plus, Minus, Popcorn, Coffee, UtensilsCrossed, Sparkles, Check, ShoppingBag } from "lucide-react";

interface FoodBeverageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProceed: (items: OrderedFoodItem[], totalAmount: number) => void;
  initialOrders?: OrderedFoodItem[];
}

export const FoodBeverageModal: React.FC<FoodBeverageModalProps> = ({
  isOpen,
  onClose,
  onProceed,
  initialOrders = [],
}) => {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [vegOnly, setVegOnly] = useState<boolean>(false);
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  useEffect(() => {
    if (isOpen) {
      const map: Record<string, number> = {};
      initialOrders.forEach((item) => {
        map[item.id] = item.quantity;
      });
      setQuantities(map);
    }
  }, [isOpen, initialOrders]);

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

  const categories = ["All", "Combos", "Popcorn", "Beverages", "Snacks"];

  const filteredItems = FOOD_ITEMS.filter((item) => {
    if (activeCategory !== "All" && item.category !== activeCategory) return false;
    if (vegOnly && !item.veg) return false;
    return true;
  });

  const handleIncrement = (id: string) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: (prev[id] || 0) + 1,
    }));
  };

  const handleDecrement = (id: string) => {
    setQuantities((prev) => {
      const current = prev[id] || 0;
      if (current <= 1) {
        const next = { ...prev };
        delete next[id];
        return next;
      }
      return { ...prev, [id]: current - 1 };
    });
  };

  const totalFoodAmount = Object.entries(quantities).reduce((sum, [id, qty]) => {
    const item = FOOD_ITEMS.find((f) => f.id === id);
    const quantityNum = Number(qty) || 0;
    return sum + (item ? item.price * quantityNum : 0);
  }, 0);

  const totalItemsCount = Object.values(quantities).reduce<number>((a, b) => a + (Number(b) || 0), 0);

  const handleContinue = () => {
    const ordered: OrderedFoodItem[] = Object.entries(quantities)
      .filter(([_, qty]) => Number(qty) > 0)
      .map(([id, qty]) => {
        const item = FOOD_ITEMS.find((f) => f.id === id)!;
        return {
          id: item.id,
          name: item.name,
          quantity: Number(qty),
          price: item.price,
        };
      });
    onProceed(ordered, totalFoodAmount);
  };

  const handleSkip = () => {
    onProceed([], 0);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Combos":
        return <Sparkles className="w-5 h-5 text-amber-500" />;
      case "Popcorn":
        return <Popcorn className="w-5 h-5 text-yellow-500" />;
      case "Beverages":
        return <Coffee className="w-5 h-5 text-sky-500" />;
      default:
        return <UtensilsCrossed className="w-5 h-5 text-rose-500" />;
    }
  };

  return createPortal(
    <div
      id="food-beverage-modal-backdrop"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-fadeIn"
    >
      <div
        id="food-beverage-modal-dialog"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[90vh] animate-scaleUp"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50 shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
                Gourmet Multiplex Bites
              </span>
              <span className="text-xs text-slate-500">Delivered directly to your seat</span>
            </div>
            <h3 className="font-black text-slate-900 text-lg sm:text-xl mt-0.5">Grab Your Movie Snacks</h3>
          </div>
          <button
            id="close-fnb-modal-btn"
            onClick={onClose}
            aria-label="Close Food & Beverage Modal"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Toolbar */}
        <div className="px-6 py-3 bg-white border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 shrink-0">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {categories.map((cat) => {
              const isSelected = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                    isSelected
                      ? "bg-slate-900 text-white shadow-xs"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Veg Only Toggle */}
          <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-200/80">
            <span className="w-3.5 h-3.5 border-2 border-emerald-600 rounded-sm flex items-center justify-center p-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-600 inline-block"></span>
            </span>
            <span>Veg Only</span>
            <input
              type="checkbox"
              checked={vegOnly}
              onChange={(e) => setVegOnly(e.target.checked)}
              className="sr-only"
            />
          </label>
        </div>

        {/* Scrollable Items Grid */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredItems.map((item) => {
              const qty = quantities[item.id] || 0;
              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-2xl border transition-all flex gap-3.5 items-start ${
                    qty > 0
                      ? "bg-rose-50/40 border-rose-300 shadow-xs"
                      : "bg-slate-50/70 border-slate-200 hover:border-slate-300"
                  }`}
                >
                  {/* Category vector badge */}
                  <div className="w-14 h-14 rounded-xl bg-white border border-slate-200 flex flex-col items-center justify-center shrink-0 shadow-xs">
                    {getCategoryIcon(item.category)}
                    <span className="text-[9px] font-bold text-slate-500 mt-1 uppercase">
                      {item.category.slice(0, 4)}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {/* Veg indicator dot */}
                      <span className="w-3 h-3 border border-emerald-600 rounded-xs flex items-center justify-center p-0.5 shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 inline-block"></span>
                      </span>
                      <h4 className="font-bold text-slate-900 text-sm truncate">{item.name}</h4>
                      {item.badge && (
                        <span className="px-1.5 py-0.2 bg-amber-100 text-amber-800 text-[10px] font-black rounded-md border border-amber-300">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                      {item.description}
                    </p>
                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-200/60">
                      <div>
                        <span className="font-black text-slate-900 text-sm">₹{item.price}</span>
                        <span className="text-[10px] text-slate-400 ml-1.5">{item.calories}</span>
                      </div>

                      {/* Quantity Stepper */}
                      {qty === 0 ? (
                        <button
                          id={`add-fnb-${item.id}`}
                          onClick={() => handleIncrement(item.id)}
                          className="px-3.5 py-1.5 bg-white hover:bg-rose-50 text-rose-600 hover:text-rose-700 border border-rose-300 font-bold text-xs rounded-xl shadow-2xs transition-all active:scale-95 flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>ADD</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-2 bg-rose-600 text-white rounded-xl px-2 py-1 shadow-xs">
                          <button
                            onClick={() => handleDecrement(item.id)}
                            className="p-0.5 hover:bg-rose-700 rounded transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="font-black text-xs min-w-[16px] text-center">{qty}</span>
                          <button
                            onClick={() => handleIncrement(item.id)}
                            className="p-0.5 hover:bg-rose-700 rounded transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-slate-200 text-slate-700 font-bold">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-500">
                {totalItemsCount > 0 ? `${totalItemsCount} item(s) selected` : "No snacks added"}
              </div>
              <div className="font-black text-slate-900 text-base">
                F&amp;B Total: ₹{totalFoodAmount}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="skip-fnb-btn"
              onClick={handleSkip}
              className="px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-600 hover:text-slate-900 transition-colors"
            >
              Skip F&amp;B
            </button>
            <button
              id="continue-to-payment-btn"
              onClick={handleContinue}
              className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md shadow-rose-500/20 transition-all active:scale-95 flex items-center gap-2"
            >
              <span>Continue to Payment</span>
              <span>→</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
