import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Movie, Cinema, CinemaShowtime, Seat, OrderedFoodItem, Booking, LiveActivityEvent } from "./types";
import { MOVIES } from "./data/movies";
import { CINEMAS } from "./data/cinemasList";
import { NavBar } from "./components/NavBar";
import { Footer } from "./components/Footer";
import { LiveEventFeed } from "./components/LiveEventFeed";
import { ConfettiCanvas } from "./components/ConfettiCanvas";

// Pages
import { HomePage } from "./pages/HomePage";
import { MovieDetailPage } from "./pages/MovieDetailPage";
import { ShowtimesPage } from "./pages/ShowtimesPage";
import { SeatSelectionPage } from "./pages/SeatSelectionPage";

// Modals
import { TrailerModal } from "./components/modals/TrailerModal";
import { LanguageFormatModal } from "./components/modals/LanguageFormatModal";
import { FoodBeverageModal } from "./components/modals/FoodBeverageModal";
import { PaymentModal, BookingSummaryData } from "./components/modals/PaymentModal";
import { TicketPassModal } from "./components/modals/TicketPassModal";
import { AdminPanelModal } from "./components/modals/AdminPanelModal";
import { MyBookingsDrawer } from "./components/MyBookingsDrawer";

export default function App() {
  // Navigation Route
  const [currentRoute, setCurrentRoute] = useState<"home" | "movie-detail" | "showtimes" | "seat-selection">("home");

  // User Identification for atomic locks
  const [userId] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("showtime_client_user_id");
      if (stored) return stored;
      const created = "usr_" + Math.random().toString(36).substring(2, 9);
      localStorage.setItem("showtime_client_user_id", created);
      return created;
    }
    return "usr_demo";
  });

  // Global Filter States
  const [currentCity, setCurrentCity] = useState<string>("Mumbai");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Flow State
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<string>("Hindi");
  const [selectedFormat, setSelectedFormat] = useState<string>("IMAX 2D");
  const [selectedCinema, setSelectedCinema] = useState<Cinema | null>(null);
  const [selectedShowtime, setSelectedShowtime] = useState<CinemaShowtime | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>("Today, 16 Aug");

  // Seat & F&B State
  const [selectedSeats, setSelectedSeats] = useState<Seat[]>([]);
  const [ticketSubtotal, setTicketSubtotal] = useState<number>(0);
  const [orderedFoodItems, setOrderedFoodItems] = useState<OrderedFoodItem[]>([]);
  const [foodSubtotal, setFoodSubtotal] = useState<number>(0);

  // Bookings Store
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [activeTicketBooking, setActiveTicketBooking] = useState<Booking | null>(null);

  // Modals visibility
  const [isTrailerModalOpen, setIsTrailerModalOpen] = useState<boolean>(false);
  const [trailerData, setTrailerData] = useState<{ trailerId: string; title: string }>({ trailerId: "", title: "" });
  const [isLangFormatModalOpen, setIsLangFormatModalOpen] = useState<boolean>(false);
  const [langModalMovie, setLangModalMovie] = useState<Movie | null>(null);
  const [isFoodModalOpen, setIsFoodModalOpen] = useState<boolean>(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState<boolean>(false);
  const [isTicketModalOpen, setIsTicketModalOpen] = useState<boolean>(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState<boolean>(false);
  const [isBookingsDrawerOpen, setIsBookingsDrawerOpen] = useState<boolean>(false);
  const [showConfetti, setShowConfetti] = useState<boolean>(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState<boolean>(false);

  // Live Concurrency Presence & Events
  const [activeViewersCount, setActiveViewersCount] = useState<number>(28);
  const [liveEvents, setLiveEvents] = useState<LiveActivityEvent[]>([]);

  // 1. Fetch initial user bookings
  const loadBookings = async () => {
    try {
      const res = await fetch("/api/bookings");
      if (res.ok) {
        const data = await res.json();
        setBookings(data.bookings || []);
      }
    } catch (e) {
      console.error("Failed to load bookings:", e);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  // 2. Heartbeat presence polling
  const sendHeartbeat = useCallback(async () => {
    try {
      const payload = {
        viewerId: userId,
        route: currentRoute,
        movieId: selectedMovie?.id,
        cinemaId: selectedCinema?.id,
        showtime: selectedShowtime?.time,
      };
      const res = await fetch("/api/heartbeat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        setActiveViewersCount(data.activeViewersCount || 28);
        if (data.liveEvents) {
          setLiveEvents(data.liveEvents);
        }
      }
    } catch (err) {
      // quiet fallback
    }
  }, [userId, currentRoute, selectedMovie?.id, selectedCinema?.id, selectedShowtime?.time]);

  useEffect(() => {
    sendHeartbeat();
    const interval = setInterval(sendHeartbeat, 3000);
    return () => clearInterval(interval);
  }, [sendHeartbeat]);

  // Handle Trailer Opening
  const handleWatchTrailer = (movie: Movie) => {
    setTrailerData({
      trailerId: movie.trailerId || "dQw4w9WgXcQ",
      title: movie.title,
    });
    setIsTrailerModalOpen(true);
  };

  // Handle Book Movie CTA from Card or Detail (triggers Language / Format Picker)
  const handleStartBooking = (movie: Movie) => {
    setLangModalMovie(movie);
    setIsLangFormatModalOpen(true);
  };

  // Handle Language & Format Confirmed -> Navigate to Showtimes
  const handleLanguageFormatConfirmed = (lang: string, fmt: string) => {
    if (!langModalMovie) return;
    setSelectedMovie(langModalMovie);
    setSelectedLanguage(lang);
    setSelectedFormat(fmt);
    setIsLangFormatModalOpen(false);
    setCurrentRoute("showtimes");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Handle Showtime Selection -> Navigate to Seat Selection
  const handleShowtimeSelected = (selection: { cinema: Cinema; showtime: CinemaShowtime; date: string }) => {
    setSelectedCinema(selection.cinema);
    setSelectedShowtime(selection.showtime);
    setSelectedDate(selection.date);
    setSelectedSeats([]);
    setTicketSubtotal(0);
    setOrderedFoodItems([]);
    setFoodSubtotal(0);
    setCurrentRoute("seat-selection");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Handle Proceed to Food Modal from Seat Map
  const handleProceedToFood = (seats: Seat[], tSubtotal: number) => {
    setSelectedSeats(seats);
    setTicketSubtotal(tSubtotal);
    setIsFoodModalOpen(true);
  };

  // Handle Proceed Direct to Payment (Skipping food)
  const handleProceedDirectToPayment = (seats: Seat[], tSubtotal: number) => {
    setSelectedSeats(seats);
    setTicketSubtotal(tSubtotal);
    setOrderedFoodItems([]);
    setFoodSubtotal(0);
    setIsPaymentModalOpen(true);
  };

  // Handle Food Items Confirmed
  const handleFoodConfirmed = (items: OrderedFoodItem[], fSubtotal: number) => {
    setOrderedFoodItems(items);
    setFoodSubtotal(fSubtotal);
    setIsFoodModalOpen(false);
    setIsPaymentModalOpen(true);
  };

  // Handle Final Payment Submission
  const handleConfirmPayment = async (payload: {
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    paymentMethod: string;
    promoCode: string;
    discountAmount: number;
    totalAmount: number;
  }) => {
    if (!selectedMovie || !selectedCinema || !selectedShowtime) return;

    try {
      setIsProcessingPayment(true);
      const bookingRequest = {
        userId,
        seatIds: selectedSeats.map((s) => s.id),
        customerName: payload.customerName,
        customerPhone: payload.customerPhone,
        customerEmail: payload.customerEmail,
        movieTitle: selectedMovie.title,
        cinemaName: selectedCinema.name,
        cinemaLocation: selectedCinema.address,
        showtime: selectedShowtime.time,
        date: selectedDate,
        language: selectedLanguage,
        format: selectedFormat,
        foodItems: orderedFoodItems,
        ticketSubtotal,
        foodSubtotal,
        discountAmount: payload.discountAmount,
        promoCode: payload.promoCode,
        paymentMethod: payload.paymentMethod,
        totalAmount: payload.totalAmount,
      };

      const res = await fetch("/api/confirm-booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingRequest),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Booking transaction failed. Please choose another seat.");
        setIsProcessingPayment(false);
        return;
      }

      // Success!
      setIsPaymentModalOpen(false);
      setIsProcessingPayment(false);
      setActiveTicketBooking(data.booking);
      setIsTicketModalOpen(true);
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 5500);

      // Refresh bookings
      loadBookings();
    } catch (err) {
      console.error("Payment Confirmation Error:", err);
      alert("Payment processing error. Please try again.");
      setIsProcessingPayment(false);
    }
  };

  // Check in ticket handler
  const handleCheckInTicket = (ticketCode: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.ticketCode === ticketCode ? { ...b, checkedIn: true, checkedInAt: Date.now() } : b))
    );
  };

  // Build current summary for PaymentModal
  const bookingSummaryData: BookingSummaryData = useMemo(() => {
    return {
      movieTitle: selectedMovie?.title || "",
      cinemaName: selectedCinema?.name || "",
      cinemaLocation: selectedCinema?.address || "",
      showtime: selectedShowtime?.time || "",
      date: selectedDate,
      language: selectedLanguage,
      format: selectedFormat,
      seatIds: selectedSeats.map((s) => s.id),
      ticketSubtotal,
      foodItems: orderedFoodItems,
      foodSubtotal,
    };
  }, [
    selectedMovie,
    selectedCinema,
    selectedShowtime,
    selectedDate,
    selectedLanguage,
    selectedFormat,
    selectedSeats,
    ticketSubtotal,
    orderedFoodItems,
    foodSubtotal,
  ]);

  return (
    <div className="min-h-screen w-full max-w-full min-w-0 overflow-x-hidden bg-slate-900 text-slate-100 flex flex-col selection:bg-rose-500 selection:text-white">
      {/* 1. Confetti Burst on Success */}
      {showConfetti && <ConfettiCanvas />}

      {/* 2. Top Global Navigation Header */}
      <NavBar
        currentCity={currentCity}
        onCityChange={(city) => setCurrentCity(city)}
        searchQuery={searchQuery}
        onSearchChange={(q) => setSearchQuery(q)}
        onNavigate={(route) => {
          if (route === "/") {
            setCurrentRoute("home");
            window.scrollTo({ top: 0, behavior: "smooth" });
          } else if (route === "/admin" || route === "/scan") {
            setIsAdminModalOpen(true);
          }
        }}
        bookingsCount={bookings.length}
        onOpenBookings={() => setIsBookingsDrawerOpen(true)}
        activeViewersCount={activeViewersCount}
      />

      {/* 3. Main Views Routing */}
      <main className="flex-1 w-full min-w-0">
        {currentRoute === "home" && (
          <HomePage
            movies={MOVIES}
            currentCity={currentCity}
            searchQuery={searchQuery}
            onSelectMovie={(movie) => {
              setSelectedMovie(movie);
              setCurrentRoute("movie-detail");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onBookMovie={(movie) => handleStartBooking(movie)}
            onWatchTrailer={(movie) => handleWatchTrailer(movie)}
          />
        )}

        {currentRoute === "movie-detail" && selectedMovie && (
          <MovieDetailPage
            movie={selectedMovie}
            onBack={() => {
              setCurrentRoute("home");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onBookTickets={(movie) => handleStartBooking(movie)}
            onPlayTrailer={(movie) => handleWatchTrailer(movie)}
          />
        )}

        {currentRoute === "showtimes" && selectedMovie && (
          <ShowtimesPage
            movie={selectedMovie}
            selectedLanguage={selectedLanguage}
            selectedFormat={selectedFormat}
            currentCity={currentCity}
            onBack={() => {
              setCurrentRoute("movie-detail");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onSelectShowtime={handleShowtimeSelected}
          />
        )}

        {currentRoute === "seat-selection" && selectedMovie && selectedCinema && selectedShowtime && (
          <SeatSelectionPage
            movie={selectedMovie}
            cinema={selectedCinema}
            showtime={selectedShowtime}
            selectedDate={selectedDate}
            selectedLanguage={selectedLanguage}
            selectedFormat={selectedFormat}
            userId={userId}
            onBack={() => {
              setCurrentRoute("showtimes");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onProceedToFood={handleProceedToFood}
            onProceedDirectToPayment={handleProceedDirectToPayment}
          />
        )}
      </main>

      {/* 4. Real-time Live Event Bottom Activity Ticker */}
      <LiveEventFeed
        events={liveEvents}
        activeViewersCount={activeViewersCount}
        onClear={() => setLiveEvents([])}
      />

      {/* 5. Footer */}
      <Footer
        onNavigate={(route) => {
          if (route === "/") {
            setCurrentRoute("home");
            window.scrollTo({ top: 0, behavior: "smooth" });
          } else if (route === "/admin" || route === "/scan") {
            setIsAdminModalOpen(true);
          }
        }}
        onOpenBookings={() => setIsBookingsDrawerOpen(true)}
      />

      {/* 6. Modals */}

      {/* Trailer Modal */}
      <TrailerModal
        isOpen={isTrailerModalOpen}
        onClose={() => setIsTrailerModalOpen(false)}
        trailerId={trailerData.trailerId}
        movieTitle={trailerData.title}
      />

      {/* Language / Format Picker Modal */}
      {langModalMovie && (
        <LanguageFormatModal
          isOpen={isLangFormatModalOpen}
          onClose={() => setIsLangFormatModalOpen(false)}
          movie={langModalMovie}
          onSelect={handleLanguageFormatConfirmed}
        />
      )}

      {/* Food & Beverage Add-on Modal */}
      <FoodBeverageModal
        isOpen={isFoodModalOpen}
        onClose={() => {
          setIsFoodModalOpen(false);
          setIsPaymentModalOpen(true);
        }}
        onProceed={handleFoodConfirmed}
        initialOrders={orderedFoodItems}
      />

      {/* Checkout & Payment Modal */}
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        summary={bookingSummaryData}
        onConfirm={handleConfirmPayment}
        isProcessing={isProcessingPayment}
      />

      {/* Digital M-Ticket QR Pass Modal */}
      <TicketPassModal
        isOpen={isTicketModalOpen}
        onClose={() => setIsTicketModalOpen(false)}
        booking={activeTicketBooking}
        onCheckInTicket={handleCheckInTicket}
      />

      {/* Staff Gate Scanner & Admin Console Modal */}
      <AdminPanelModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        onRefreshData={loadBookings}
      />

      {/* My Bookings History Drawer */}
      <MyBookingsDrawer
        isOpen={isBookingsDrawerOpen}
        onClose={() => setIsBookingsDrawerOpen(false)}
        bookings={bookings}
        onSelectBooking={(b) => {
          setActiveTicketBooking(b);
          setIsBookingsDrawerOpen(false);
          setIsTicketModalOpen(true);
        }}
      />
    </div>
  );
}
