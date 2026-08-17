import { Cinema } from "../types";

export const CITIES = [
  "Mumbai",
  "Delhi-NCR",
  "Bengaluru",
  "Hyderabad",
  "Chennai",
  "Kolkata",
  "Pune",
];

export const CINEMAS: Cinema[] = [
  // Mumbai
  {
    id: "mum-pvr-palladium",
    name: "PVR INOX Palladium & Phoenix",
    address: "Level 4, High Street Phoenix, Senapati Bapat Marg, Lower Parel",
    city: "Mumbai",
    distance: "2.4 km away",
    amenityTags: ["M-Ticket", "Dolby Atmos", "IMAX with Laser", "Recliner Seats", "Gourmet Menu"],
    showtimes: [
      { time: "09:30 AM", format: "2D", language: "Hindi", price: 240, status: "available" },
      { time: "12:45 PM", format: "IMAX 3D", language: "English", price: 650, status: "filling" },
      { time: "04:15 PM", format: "4DX 3D", language: "English", price: 750, status: "almost_full" },
      { time: "07:30 PM", format: "IMAX 3D", language: "English", price: 850, status: "almost_full" },
      { time: "10:45 PM", format: "2D Dolby Atmos", language: "Hindi", price: 380, status: "available" },
    ],
  },
  {
    id: "mum-cinepolis-viviana",
    name: "Cinépolis VIP Viviana & Andheri West",
    address: "Citi Mall, New Link Rd, Phase D, Oshiwara, Andheri West",
    city: "Mumbai",
    distance: "5.8 km away",
    amenityTags: ["M-Ticket", "VIP Luxury Lounge", "Dolby 7.1", "Full Recline"],
    showtimes: [
      { time: "10:15 AM", format: "2D", language: "Hindi", price: 280, status: "available" },
      { time: "01:30 PM", format: "3D", language: "English", price: 420, status: "available" },
      { time: "05:00 PM", format: "VIP 3D", language: "English", price: 720, status: "filling" },
      { time: "08:15 PM", format: "VIP 2D", language: "Hindi", price: 680, status: "almost_full" },
    ],
  },
  {
    id: "mum-inox-megaplex",
    name: "INOX Megaplex Inorbit",
    address: "3rd Floor, Inorbit Mall, Link Road, Malad West",
    city: "Mumbai",
    distance: "8.2 km away",
    amenityTags: ["M-Ticket", "ScreenX 270°", "Dolby Atmos", "MX4D"],
    showtimes: [
      { time: "11:00 AM", format: "2D", language: "Hindi", price: 220, status: "available" },
      { time: "02:15 PM", format: "ScreenX", language: "English", price: 480, status: "filling" },
      { time: "06:30 PM", format: "MX4D 3D", language: "English", price: 650, status: "almost_full" },
      { time: "09:45 PM", format: "2D", language: "Hindi", price: 290, status: "available" },
    ],
  },

  // Delhi-NCR
  {
    id: "del-pvr-directors-cut",
    name: "PVR Director's Cut Ambience",
    address: "3rd Floor, Ambience Mall, Nelson Mandela Marg, Vasant Kunj",
    city: "Delhi-NCR",
    distance: "3.1 km away",
    amenityTags: ["M-Ticket", "Luxury Recliner", "Dolby Atmos", "In-Seat Waiter Service"],
    showtimes: [
      { time: "11:30 AM", format: "Director's Cut", language: "English", price: 800, status: "available" },
      { time: "03:15 PM", format: "Director's Cut", language: "English", price: 950, status: "filling" },
      { time: "07:00 PM", format: "Director's Cut", language: "English", price: 1100, status: "almost_full" },
      { time: "10:30 PM", format: "Director's Cut", language: "Hindi", price: 850, status: "available" },
    ],
  },
  {
    id: "del-inox-laserplex",
    name: "INOX Laserplex DLF Mall of India",
    address: "Sector 18, Noida, Uttar Pradesh",
    city: "Delhi-NCR",
    distance: "6.5 km away",
    amenityTags: ["M-Ticket", "Laser 4K", "Dolby Atmos", "BigPix Projection"],
    showtimes: [
      { time: "10:00 AM", format: "2D", language: "Hindi", price: 260, status: "available" },
      { time: "01:15 PM", format: "Laser 3D", language: "English", price: 480, status: "filling" },
      { time: "04:45 PM", format: "Laser 3D", language: "English", price: 540, status: "almost_full" },
      { time: "08:00 PM", format: "Laser 2D", language: "Hindi", price: 420, status: "almost_full" },
      { time: "11:15 PM", format: "2D", language: "English", price: 300, status: "available" },
    ],
  },

  // Bengaluru
  {
    id: "blr-pvr-superplex",
    name: "PVR Superplex Forum South & Vega",
    address: "Forum South Bangalore, Konanakunte Cross, Kanakapura Road",
    city: "Bengaluru",
    distance: "4.2 km away",
    amenityTags: ["M-Ticket", "IMAX with Laser", "4DX", "Dolby Atmos", "Playhouse"],
    showtimes: [
      { time: "09:45 AM", format: "2D", language: "Kannada", price: 200, status: "available" },
      { time: "01:00 PM", format: "IMAX 3D", language: "English", price: 620, status: "filling" },
      { time: "04:30 PM", format: "4DX 3D", language: "English", price: 720, status: "almost_full" },
      { time: "07:45 PM", format: "IMAX 3D", language: "English", price: 800, status: "almost_full" },
      { time: "11:00 PM", format: "2D Dolby Atmos", language: "Telugu", price: 350, status: "available" },
    ],
  },
  {
    id: "blr-cinepolis-orion",
    name: "Cinépolis Orion Mall",
    address: "Dr Rajkumar Rd, Rajajinagar, Bengaluru",
    city: "Bengaluru",
    distance: "6.8 km away",
    amenityTags: ["M-Ticket", "Dolby Atmos", "VIP Club", "Recliners"],
    showtimes: [
      { time: "10:30 AM", format: "2D", language: "Hindi", price: 230, status: "available" },
      { time: "02:00 PM", format: "3D", language: "English", price: 390, status: "available" },
      { time: "05:30 PM", format: "VIP 3D", language: "English", price: 650, status: "filling" },
      { time: "09:00 PM", format: "VIP 2D", language: "Kannada", price: 580, status: "almost_full" },
    ],
  },

  // Hyderabad
  {
    id: "hyd-prasads-multiplex",
    name: "Prasads Multiplex Large Screen",
    address: "Necklace Road, NTR Gardens, Khairatabad",
    city: "Hyderabad",
    distance: "3.5 km away",
    amenityTags: ["M-Ticket", "PCX Giant Screen", "Dual 4K Laser", "Dolby Atmos 64 Ch"],
    showtimes: [
      { time: "08:45 AM", format: "PCX Giant Screen", language: "Telugu", price: 350, status: "almost_full" },
      { time: "12:15 PM", format: "PCX Giant Screen", language: "English", price: 450, status: "almost_full" },
      { time: "03:45 PM", format: "PCX Giant Screen", language: "Telugu", price: 400, status: "almost_full" },
      { time: "07:15 PM", format: "PCX Giant Screen", language: "English", price: 500, status: "almost_full" },
      { time: "10:30 PM", format: "2D Dolby Atmos", language: "Hindi", price: 280, status: "available" },
    ],
  },
  {
    id: "hyd-amb-cinemas",
    name: "AMB Cinemas Superplex",
    address: "Sarath City Capital Mall, Gachibowli - Miyapur Rd",
    city: "Hyderabad",
    distance: "7.0 km away",
    amenityTags: ["M-Ticket", "Laser Projection", "Dolby Atmos", "VIP Lounge", "Valet Parking"],
    showtimes: [
      { time: "10:15 AM", format: "2D", language: "Telugu", price: 250, status: "available" },
      { time: "01:45 PM", format: "3D Atmos", language: "English", price: 420, status: "filling" },
      { time: "05:15 PM", format: "VIP Laser", language: "Telugu", price: 600, status: "almost_full" },
      { time: "08:45 PM", format: "VIP Laser", language: "English", price: 650, status: "almost_full" },
    ],
  },

  // Chennai
  {
    id: "che-sathyam-cinemas",
    name: "Sathyam Cinemas Royapettah",
    address: "8, Thiru Vi Ka Road, Royapettah, Chennai",
    city: "Chennai",
    distance: "2.8 km away",
    amenityTags: ["M-Ticket", "RDX 4K Laser", "Dolby Atmos", "Legendary Popcorn Bar"],
    showtimes: [
      { time: "09:00 AM", format: "2D Atmos", language: "Tamil", price: 190, status: "available" },
      { time: "12:30 PM", format: "RDX Laser 3D", language: "English", price: 280, status: "filling" },
      { time: "04:00 PM", format: "RDX Laser 2D", language: "Tamil", price: 250, status: "almost_full" },
      { time: "07:30 PM", format: "RDX Laser 3D", language: "English", price: 320, status: "almost_full" },
      { time: "10:45 PM", format: "2D Atmos", language: "Tamil", price: 200, status: "available" },
    ],
  },

  // Kolkata
  {
    id: "kol-inox-south-city",
    name: "INOX South City Mall",
    address: "375, Prince Anwar Shah Rd, South City Complex, Jadavpur",
    city: "Kolkata",
    distance: "4.5 km away",
    amenityTags: ["M-Ticket", "IMAX Laser", "Club Recliners", "Dolby Atmos"],
    showtimes: [
      { time: "10:45 AM", format: "2D", language: "Bengali", price: 220, status: "available" },
      { time: "02:00 PM", format: "IMAX 3D", language: "English", price: 580, status: "filling" },
      { time: "05:30 PM", format: "IMAX 3D", language: "English", price: 650, status: "almost_full" },
      { time: "09:00 PM", format: "2D Dolby Atmos", language: "Hindi", price: 320, status: "available" },
    ],
  },

  // Pune
  {
    id: "pun-pvr-phoenix",
    name: "PVR Phoenix Marketcity Viman Nagar",
    address: "S. No 207, Viman Nagar Road, Clover Park",
    city: "Pune",
    distance: "3.8 km away",
    amenityTags: ["M-Ticket", "4DX 3D", "P[XL] Large Screen", "Dolby Atmos", "Recliners"],
    showtimes: [
      { time: "09:30 AM", format: "2D", language: "Marathi", price: 210, status: "available" },
      { time: "01:00 PM", format: "4DX 3D", language: "English", price: 620, status: "filling" },
      { time: "04:30 PM", format: "P[XL] Laser", language: "Hindi", price: 450, status: "almost_full" },
      { time: "08:00 PM", format: "4DX 3D", language: "English", price: 700, status: "almost_full" },
      { time: "11:15 PM", format: "2D", language: "Hindi", price: 260, status: "available" },
    ],
  },
];
