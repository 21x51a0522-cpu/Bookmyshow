import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { OrderedFoodItem } from "../../types";
import {
  X,
  Ticket,
  Utensils,
  Tag,
  CreditCard,
  Smartphone,
  Building,
  Wallet,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Clock,
} from "lucide-react";

export interface BookingSummaryData {
  movieTitle: string;
  cinemaName: string;
  cinemaLocation: string;
  showtime: string;
  date: string;
  language: string;
  format: string;
  seatIds: string[];
  ticketSubtotal: number;
  foodItems: OrderedFoodItem[];
  foodSubtotal: number;
}

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  summary: BookingSummaryData;
  onConfirm: (bookingPayload: {
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    paymentMethod: string;
    promoCode: string;
    discountAmount: number;
    totalAmount: number;
  }) => void;
  isProcessing?: boolean;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  summary,
  onConfirm,
  isProcessing = false,
}) => {
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "Card" | "NetBanking" | "Wallets">("UPI");

  // Payment form mock inputs
  const [upiId, setUpiId] = useState("");
  const [selectedUpiApp, setSelectedUpiApp] = useState("GPay");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [selectedBank, setSelectedBank] = useState("HDFC Bank");
  const [selectedWallet, setSelectedWallet] = useState("Paytm Wallet");

  // Promo code states
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [promoMessage, setPromoMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isProcessing) onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose, isProcessing]);

  if (!isOpen || typeof document === "undefined") return null;

  // Fee computations
  const rawSubtotal = summary.ticketSubtotal + summary.foodSubtotal;
  const convenienceFee = Math.round(summary.ticketSubtotal * 0.08); // 8% fee
  const gstOnFee = Math.round(convenienceFee * 0.18); // 18% GST on convenience fee
  const totalBeforeDiscount = rawSubtotal + convenienceFee + gstOnFee;
  const grandTotal = Math.max(0, totalBeforeDiscount - discountAmount);

  // Apply promo helper
  const handleApplyPromo = (codeToApply?: string) => {
    const code = (codeToApply || promoInput).trim().toUpperCase();
    if (!code) return;

    if (code === "SHOWTIME50") {
      if (totalBeforeDiscount < 300) {
        setPromoMessage({ type: "error", text: "Minimum cart total of ₹300 required for SHOWTIME50" });
        return;
      }
      setAppliedPromo("SHOWTIME50");
      setDiscountAmount(50);
      setPromoMessage({ type: "success", text: "Flat ₹50 savings applied!" });
    } else if (code === "FIRSTBOOK") {
      if (totalBeforeDiscount < 200) {
        setPromoMessage({ type: "error", text: "Minimum cart total of ₹200 required for FIRSTBOOK" });
        return;
      }
      const disc = Math.min(100, Math.round(totalBeforeDiscount * 0.2));
      setAppliedPromo("FIRSTBOOK");
      setDiscountAmount(disc);
      setPromoMessage({ type: "success", text: `20% Welcome Discount (₹${disc}) applied!` });
    } else if (code === "POPCORNFREE") {
      if (summary.foodItems.length === 0) {
        setPromoMessage({ type: "error", text: "Requires at least one F&B item in your order!" });
        return;
      }
      if (totalBeforeDiscount < 400) {
        setPromoMessage({ type: "error", text: "Minimum cart total of ₹400 required for POPCORNFREE" });
        return;
      }
      setAppliedPromo("POPCORNFREE");
      setDiscountAmount(80);
      setPromoMessage({ type: "success", text: "₹80 Popcorn Voucher discount applied!" });
    } else {
      setPromoMessage({ type: "error", text: "Invalid promo code. Try SHOWTIME50 or FIRSTBOOK" });
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setDiscountAmount(0);
    setPromoInput("");
    setPromoMessage(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!customerName.trim()) {
      setFormError("Please enter your full name");
      return;
    }
    const cleanPhone = customerPhone.replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      setFormError("Please enter a valid 10-digit mobile number for SMS ticket delivery");
      return;
    }

    onConfirm({
      customerName: customerName.trim(),
      customerPhone: cleanPhone,
      customerEmail: customerEmail.trim(),
      paymentMethod,
      promoCode: appliedPromo || "",
      discountAmount,
      totalAmount: grandTotal,
    });
  };

  return createPortal(
    <div
      id="payment-modal-backdrop"
      onClick={isProcessing ? undefined : onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-fadeIn"
    >
      <div
        id="payment-modal-dialog"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[92vh] animate-scaleUp"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-black uppercase tracking-wider text-emerald-600">
                100% Secure Checkout
              </span>
              <h3 className="font-black text-slate-900 text-base sm:text-lg">Review &amp; Complete Payment</h3>
            </div>
          </div>
          {!isProcessing && (
            <button
              id="close-payment-modal-btn"
              onClick={onClose}
              aria-label="Close Payment Modal"
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Content: 2 Columns */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-slate-200">
          {/* Left Column: Order Summary & Price Breakdown */}
          <div className="md:col-span-5 p-6 bg-slate-50/70 space-y-5">
            {/* Film & Show details */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase text-slate-600">Booking Summary</span>
              <h4 className="font-black text-slate-900 text-base">{summary.movieTitle}</h4>
              <p className="text-xs text-slate-600 font-medium">
                {summary.cinemaName}, {summary.cinemaLocation}
              </p>
              <div className="inline-flex items-center gap-2 pt-1">
                <span className="px-2 py-0.5 bg-slate-900 text-white text-[11px] font-bold rounded-md">
                  {summary.format}
                </span>
                <span className="px-2 py-0.5 bg-slate-200 text-slate-800 text-[11px] font-bold rounded-md">
                  {summary.language}
                </span>
                <span className="text-xs text-slate-600 font-semibold">
                  {summary.date} • {summary.showtime}
                </span>
              </div>
            </div>

            {/* Seats Badge List */}
            <div className="p-3 bg-white rounded-xl border border-slate-200">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
                <span className="flex items-center gap-1 font-semibold">
                  <Ticket className="w-3.5 h-3.5 text-rose-600" />
                  <span>Selected Seats ({summary.seatIds.length})</span>
                </span>
                <span className="font-bold text-slate-900">₹{summary.ticketSubtotal}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {summary.seatIds.map((id) => (
                  <span
                    key={id}
                    className="px-2 py-0.5 bg-rose-50 text-rose-700 font-black text-xs rounded-md border border-rose-200"
                  >
                    {id}
                  </span>
                ))}
              </div>
            </div>

            {/* F&B List if present */}
            {summary.foodItems.length > 0 && (
              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                  <span className="flex items-center gap-1 font-semibold">
                    <Utensils className="w-3.5 h-3.5 text-amber-600" />
                    <span>Food &amp; Beverage ({summary.foodItems.length})</span>
                  </span>
                  <span className="font-bold text-slate-900">₹{summary.foodSubtotal}</span>
                </div>
                {summary.foodItems.map((item) => (
                  <div key={item.id} className="flex items-center justify-between text-xs text-slate-700">
                    <span className="truncate pr-2">
                      {item.name} <strong className="text-slate-900">×{item.quantity}</strong>
                    </span>
                    <span className="font-semibold shrink-0">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Promo Code Box */}
            <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <Tag className="w-3.5 h-3.5 text-rose-600" />
                <span>Apply Promo Code</span>
              </div>
              {appliedPromo ? (
                <div className="flex items-center justify-between p-2 bg-emerald-50 border border-emerald-300 rounded-lg text-xs">
                  <div className="flex items-center gap-1.5 text-emerald-800 font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Applied: {appliedPromo} (-₹{discountAmount})</span>
                  </div>
                  <button
                    onClick={handleRemovePromo}
                    className="text-rose-600 hover:text-rose-800 font-bold text-[11px]"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    placeholder="Enter coupon code"
                    className="flex-1 px-3 py-1.5 text-xs uppercase font-bold border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-rose-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleApplyPromo()}
                    className="px-3 py-1.5 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-lg transition-colors"
                  >
                    Apply
                  </button>
                </div>
              )}

              {/* Quick Click Chips */}
              <div className="flex flex-wrap gap-1 pt-1">
                {["SHOWTIME50", "FIRSTBOOK", "POPCORNFREE"].map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleApplyPromo(code)}
                    className="px-2 py-0.5 bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-600 text-[10px] font-bold rounded-md border border-slate-200 transition-colors"
                  >
                    +{code}
                  </button>
                ))}
              </div>

              {promoMessage && (
                <p
                  className={`text-[11px] font-semibold ${
                    promoMessage.type === "success" ? "text-emerald-600" : "text-rose-600"
                  }`}
                >
                  {promoMessage.text}
                </p>
              )}
            </div>

            {/* Price Breakdown */}
            <div className="p-3 bg-slate-100/80 rounded-xl space-y-1.5 text-xs text-slate-600 border border-slate-200">
              <div className="flex justify-between">
                <span>Tickets Subtotal</span>
                <span className="font-semibold text-slate-800">₹{summary.ticketSubtotal}</span>
              </div>
              {summary.foodSubtotal > 0 && (
                <div className="flex justify-between">
                  <span>F&amp;B Subtotal</span>
                  <span className="font-semibold text-slate-800">₹{summary.foodSubtotal}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Convenience Fee (8%)</span>
                <span className="font-semibold text-slate-800">₹{convenienceFee}</span>
              </div>
              <div className="flex justify-between">
                <span>Integrated GST (18% on fee)</span>
                <span className="font-semibold text-slate-800">₹{gstOnFee}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Promo Discount</span>
                  <span>-₹{discountAmount}</span>
                </div>
              )}
              <div className="pt-2 border-t border-slate-300 flex justify-between items-center font-black text-slate-900 text-sm">
                <span>Grand Total</span>
                <span className="text-base text-rose-600 font-extrabold">₹{grandTotal}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Details & Payment Method */}
          <form onSubmit={handleSubmit} className="md:col-span-7 p-6 space-y-5 flex flex-col justify-between">
            <div className="space-y-5">
              {/* Contact details */}
              <div className="space-y-3">
                <span className="text-xs font-black uppercase tracking-wider text-slate-700 block">
                  1. Contact Information for M-Ticket
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="customer-name-input"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Rahul Sharma"
                      className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      10-Digit Mobile <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="customer-phone-input"
                      type="tel"
                      required
                      maxLength={10}
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="e.g. 9876543210"
                      className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Email Address (Optional)
                  </label>
                  <input
                    id="customer-email-input"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="e.g. rahul@example.com"
                    className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              </div>

              {/* Payment Method Switcher */}
              <div className="space-y-3">
                <span className="text-xs font-black uppercase tracking-wider text-slate-700 block">
                  2. Select Payment Method
                </span>

                {/* Tab Switcher */}
                <div className="grid grid-cols-4 gap-1.5 p-1 bg-slate-100 rounded-xl">
                  {[
                    { id: "UPI", label: "UPI", icon: Smartphone },
                    { id: "Card", label: "Cards", icon: CreditCard },
                    { id: "NetBanking", label: "NetBank", icon: Building },
                    { id: "Wallets", label: "Wallets", icon: Wallet },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const isSelected = paymentMethod === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setPaymentMethod(tab.id as any)}
                        className={`flex flex-col items-center justify-center py-2 rounded-lg text-[11px] font-bold transition-all ${
                          isSelected
                            ? "bg-white text-rose-600 shadow-xs border border-slate-200"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        <Icon className="w-4 h-4 mb-0.5" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Sub-form per method */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                  {paymentMethod === "UPI" && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        {["GPay", "PhonePe", "Paytm", "BHIM"].map((app) => (
                          <button
                            key={app}
                            type="button"
                            onClick={() => setSelectedUpiApp(app)}
                            className={`px-3 py-1.5 rounded-lg font-bold text-xs border transition-all ${
                              selectedUpiApp === app
                                ? "bg-rose-600 text-white border-rose-600"
                                : "bg-white text-slate-700 border-slate-200"
                            }`}
                          >
                            {app}
                          </button>
                        ))}
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">
                          Or Enter UPI ID / VPA
                        </label>
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="username@okhdfcbank"
                          className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-rose-500"
                        />
                      </div>
                    </div>
                  )}

                  {paymentMethod === "Card" && (
                    <div className="space-y-2.5">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">
                          Card Number
                        </label>
                        <input
                          type="text"
                          maxLength={19}
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          placeholder="4532 •••• •••• 8892"
                          className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-rose-500"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 mb-1">
                            Expiry MM/YY
                          </label>
                          <input
                            type="text"
                            maxLength={5}
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            placeholder="12/28"
                            className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 mb-1">
                            CVV
                          </label>
                          <input
                            type="password"
                            maxLength={4}
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                            placeholder="•••"
                            className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-white"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === "NetBanking" && (
                    <div className="space-y-2">
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">
                        Select Bank
                      </label>
                      <select
                        value={selectedBank}
                        onChange={(e) => setSelectedBank(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white font-semibold"
                      >
                        <option>HDFC Bank</option>
                        <option>ICICI Bank</option>
                        <option>State Bank of India</option>
                        <option>Axis Bank</option>
                        <option>Kotak Mahindra Bank</option>
                      </select>
                      <p className="text-[10px] text-slate-400">
                        You will be securely redirected to your bank portal.
                      </p>
                    </div>
                  )}

                  {paymentMethod === "Wallets" && (
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        {["Paytm Wallet", "Amazon Pay", "MobiKwik"].map((w) => (
                          <button
                            key={w}
                            type="button"
                            onClick={() => setSelectedWallet(w)}
                            className={`px-3 py-1.5 rounded-lg font-bold text-xs border ${
                              selectedWallet === w
                                ? "bg-slate-900 text-white border-slate-900"
                                : "bg-white text-slate-700 border-slate-200"
                            }`}
                          >
                            {w}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {formError && (
                <div className="flex items-center gap-1.5 p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-semibold">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}
            </div>

            {/* Submit CTA */}
            <div className="pt-4 border-t border-slate-200 space-y-2">
              <button
                id="submit-payment-btn"
                type="submit"
                disabled={isProcessing}
                className="w-full py-3.5 bg-rose-600 hover:bg-rose-700 disabled:bg-rose-400 text-white text-sm sm:text-base font-black rounded-xl shadow-lg shadow-rose-500/25 transition-all active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <Clock className="w-4 h-4 animate-spin" />
                    <span>Locking Seats &amp; Generating Pass...</span>
                  </>
                ) : (
                  <>
                    <span>Pay ₹{grandTotal} &amp; Confirm Tickets</span>
                    <span>→</span>
                  </>
                )}
              </button>
              <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>256-bit SSL Encrypted • Instant Digital Pass Generated</span>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>,
    document.body
  );
};
