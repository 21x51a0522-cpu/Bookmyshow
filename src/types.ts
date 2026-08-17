export type MovieStatus = "now_showing" | "upcoming" | "exclusive" | "classic";

export interface CastMember {
  name: string;
  role?: string;
  character?: string;
}

export interface UserReview {
  id?: string;
  userName?: string;
  author?: string;
  content?: string;
  comment?: string;
  rating?: number;
  date?: string;
  verifiedTicketHolder?: boolean;
  verifiedBuyer?: boolean;
  likes?: number;
}

export interface Movie {
  id: string;
  title: string;
  genre: string[];
  languages: string[];
  formats: string[];
  duration: string;
  rating: string;
  votes: string;
  ageRating: string;
  tagline: string;
  releaseDate: string;
  director: string;
  status: MovieStatus;
  isTrending?: boolean;
  cast: CastMember[];
  trailerId: string;
  criticConsensus?: string;
  synopsis: string;
  posterUrl: string;
  bannerUrl: string;
  accentColor: string;
  reviews?: UserReview[];
}

export interface CinemaShowtime {
  time: string;
  format: string;
  language: string;
  price: number;
  status: "available" | "filling" | "almost_full";
}

export interface Cinema {
  id: string;
  name: string;
  address: string;
  city: string;
  distance: string;
  amenityTags: string[];
  showtimes: CinemaShowtime[];
}

export interface FoodItem {
  id: string;
  name: string;
  category: "Combos" | "Popcorn" | "Beverages" | "Snacks";
  description: string;
  price: number;
  veg: boolean;
  badge?: string;
  calories: string;
}

export interface OrderedFoodItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

export type SeatTier = "Royal Recliners" | "Prime Gold" | "Classic Silver";

export interface Seat {
  id: string;
  row: string;
  number: number;
  tier: SeatTier;
  price: number;
  status: "available" | "locked" | "sold";
  lockedBy: string | null;
  lockedAt: number | null;
  soldTo?: string;
}

export interface Booking {
  id: string;
  eventId?: string;
  movieTitle?: string;
  cinemaName?: string;
  cinemaLocation?: string;
  showtime?: string;
  date?: string;
  language?: string;
  format?: string;
  seatIds: string[];
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  createdAt: number;
  ticketCode: string;
  checkedIn: boolean;
  checkedInAt?: number;
  totalAmount: number;
  ticketSubtotal?: number;
  foodSubtotal?: number;
  convenienceFee?: number;
  discountAmount?: number;
  promoCode?: string;
  paymentMethod?: string;
  foodItems?: OrderedFoodItem[];
  todayBookingCount?: number;
}

export interface LiveActivityEvent {
  id: string;
  timestamp: number;
  type: "lock" | "unlock" | "booking" | "viewer" | "release" | "system";
  message: string;
  details?: Record<string, any>;
}

export interface AdminStats {
  totalSeats: number;
  seatsSold: number;
  seatsAvailable: number;
  seatsLocked: number;
  totalRevenue: number;
  occupancyRate: number;
}
