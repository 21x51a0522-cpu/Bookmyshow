import React, { useState, useEffect } from "react";
import { Movie } from "../types";
import { MoviePoster } from "../components/MoviePoster";
import {
  Star,
  Play,
  Ticket,
  Sparkles,
  Flame,
  ShieldCheck,
  Clock,
  QrCode,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
} from "lucide-react";

interface HomePageProps {
  movies: Movie[];
  currentCity: string;
  searchQuery: string;
  onSelectMovie: (movie: Movie) => void;
  onBookMovie: (movie: Movie) => void;
  onWatchTrailer: (movie: Movie) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  movies,
  currentCity,
  searchQuery,
  onSelectMovie,
  onBookMovie,
  onWatchTrailer,
}) => {
  // Category tabs: All / now_showing / upcoming / exclusive / classic
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedLanguage, setSelectedLanguage] = useState<string>("All");
  const [selectedGenre, setSelectedGenre] = useState<string>("All");
  const [sortBy, setSortBy] = useState<"trending" | "rating" | "date">("trending");

  // Carousel slide state
  const [currentSlide, setCurrentSlide] = useState(0);

  const heroMovies = movies.filter((m) => m.isTrending || m.rating.startsWith("9")).slice(0, 3);

  // Auto rotate carousel every 6s
  useEffect(() => {
    if (heroMovies.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroMovies.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [heroMovies.length]);

  // Languages & Genres
  const allLanguages = ["All", "Hindi", "English", "Telugu", "Tamil", "Kannada", "Malayalam", "Japanese"];
  const allGenres = ["All", "Action", "Sci-Fi", "Comedy", "Horror", "Drama", "Crime", "Animation"];

  // Filter logic
  const filteredMovies = movies
    .filter((m) => {
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchTitle = m.title.toLowerCase().includes(q);
        const matchGenre = (m.genre || []).some((g) => g.toLowerCase().includes(q));
        const matchLang = (m.languages || []).some((l) => l.toLowerCase().includes(q));
        const matchDirector = m.director.toLowerCase().includes(q);
        const matchCast = (m.cast || []).some((c) => c.name.toLowerCase().includes(q));
        if (!matchTitle && !matchGenre && !matchLang && !matchDirector && !matchCast) {
          return false;
        }
      }

      // Category tab
      if (selectedCategory !== "all") {
        if (selectedCategory === "now_showing" && m.status !== "now_showing") return false;
        if (selectedCategory === "upcoming" && m.status !== "upcoming") return false;
        if (selectedCategory === "exclusive" && m.status !== "exclusive") return false;
        if (selectedCategory === "classic" && m.status !== "classic") return false;
      }

      // Language filter
      if (selectedLanguage !== "All") {
        if (!(m.languages || []).includes(selectedLanguage)) return false;
      }

      // Genre filter
      if (selectedGenre !== "All") {
        if (!(m.genre || []).includes(selectedGenre)) return false;
      }

      return true;
    })
    .sort((a, b) => {
      if (sortBy === "rating") {
        const rA = parseFloat(a.rating) || 0;
        const rB = parseFloat(b.rating) || 0;
        return rB - rA;
      }
      if (sortBy === "trending") {
        if (a.isTrending && !b.isTrending) return -1;
        if (!a.isTrending && b.isTrending) return 1;
        return parseFloat(b.rating) - parseFloat(a.rating);
      }
      // Date fallback
      return b.title.localeCompare(a.title);
    });

  const resetAllFilters = () => {
    setSelectedCategory("all");
    setSelectedLanguage("All");
    setSelectedGenre("All");
    setSortBy("trending");
  };

  const currentHero = heroMovies[currentSlide] || movies[0];

  return (
    <div className="w-full min-w-0 space-y-10 pb-16">
      {/* 1. Rotating Promo Banner Carousel */}
      {currentHero && (
        <section className="relative overflow-hidden rounded-3xl bg-slate-950 text-white shadow-xl mx-4 sm:mx-6 lg:mx-8 mt-4 border border-slate-800">
          {/* Backdrop Image */}
          <div className="absolute inset-0 z-0">
            <MoviePoster
              movie={currentHero}
              isBanner={true}
              className="w-full h-full object-cover filter brightness-[0.4] saturate-120"
            />
            {/* Gradient Overlays */}
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent z-10" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/40 z-10" />
          </div>

          {/* Slide Content */}
          <div className="relative z-20 max-w-3xl p-6 sm:p-10 lg:p-14 space-y-4">
            {/* Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 bg-rose-600 text-white text-[11px] font-black uppercase tracking-wider rounded-md shadow-md">
                FEATURED PREMIERE
              </span>
              <span className="px-2 py-0.5 bg-slate-800/90 text-amber-300 text-xs font-bold rounded-md border border-amber-500/30 flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{currentHero.rating}</span>
                <span className="text-slate-400 font-normal">({currentHero.votes})</span>
              </span>
              <span className="px-2 py-0.5 bg-slate-900/80 text-slate-300 text-xs font-semibold rounded-md border border-slate-700">
                {currentHero.duration}
              </span>
            </div>

            {/* Title & Tagline */}
            <div>
              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white drop-shadow-md">
                {currentHero.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 font-medium mt-2 max-w-xl leading-relaxed">
                {currentHero.tagline || currentHero.synopsis}
              </p>
            </div>

            {/* Formats & Languages */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-300">
              <span className="font-bold text-slate-400">Available in:</span>
              {(currentHero.formats || []).map((f) => (
                <span key={f} className="px-2 py-0.5 bg-white/10 rounded-md font-bold text-white border border-white/15">
                  {f}
                </span>
              ))}
              <span className="text-slate-500">•</span>
              <span className="text-slate-300">{(currentHero.languages || []).join(", ")}</span>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-3">
              <button
                id="hero-book-now-btn"
                onClick={() => onBookMovie(currentHero)}
                className="px-6 py-3 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-lg shadow-rose-600/30 transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
              >
                <Ticket className="w-4 h-4" />
                <span>Book Tickets Now</span>
              </button>

              <button
                id="hero-watch-trailer-btn"
                onClick={() => onWatchTrailer(currentHero)}
                className="px-5 py-3 bg-white/15 hover:bg-white/25 text-white font-bold text-xs sm:text-sm rounded-xl backdrop-blur-md border border-white/20 transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Watch Trailer</span>
              </button>
            </div>
          </div>

          {/* Carousel Controls (Right Bottom) */}
          <div className="absolute right-6 bottom-6 z-20 flex items-center gap-3">
            <div className="flex gap-1.5">
              {heroMovies.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentSlide(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    currentSlide === idx ? "w-6 bg-rose-500" : "w-2 bg-white/30 hover:bg-white/60"
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentSlide((prev) => (prev === 0 ? heroMovies.length - 1 : prev - 1))}
                aria-label="Previous Hero Slide"
                className="p-1.5 rounded-lg bg-black/40 hover:bg-black/70 text-white transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setCurrentSlide((prev) => (prev + 1) % heroMovies.length)}
                aria-label="Next Hero Slide"
                className="p-1.5 rounded-lg bg-black/40 hover:bg-black/70 text-white transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 2. Category Tabs with Live Counts */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 overflow-x-auto gap-3">
          <div className="flex items-center gap-2 shrink-0">
            {[
              { id: "all", label: "All Films", count: movies.length },
              { id: "now_showing", label: "Now Showing", count: movies.filter((m) => m.status === "now_showing").length },
              { id: "upcoming", label: "Upcoming & Advance", count: movies.filter((m) => m.status === "upcoming").length },
              { id: "exclusive", label: "IMAX & 70mm Exclusives", count: movies.filter((m) => m.status === "exclusive").length },
              { id: "classic", label: "Cult Classic Re-releases", count: movies.filter((m) => m.status === "classic").length },
            ].map((tab) => {
              const isSelected = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all shrink-0 ${
                    isSelected
                      ? "bg-slate-900 text-white shadow-md"
                      : "bg-slate-100 hover:bg-slate-200/80 text-slate-700"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-md text-[11px] font-black ${
                      isSelected ? "bg-rose-600 text-white" : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-bold text-slate-500 hidden sm:inline">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              aria-label="Sort movies by"
              className="px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500 cursor-pointer"
            >
              <option value="trending">🔥 Trending First</option>
              <option value="rating">⭐ Top Rated</option>
              <option value="date">📅 Release Alphabetical</option>
            </select>
          </div>
        </div>

        {/* 3. Secondary Filter Bars: Languages & Genres */}
        <div className="space-y-3">
          {/* Languages Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-2 shrink-0">
              Languages:
            </span>
            {allLanguages.map((lang) => {
              const isSel = selectedLanguage === lang;
              return (
                <button
                  key={lang}
                  onClick={() => setSelectedLanguage(lang)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all shrink-0 ${
                    isSel
                      ? "bg-rose-600 text-white shadow-xs"
                      : "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200"
                  }`}
                >
                  {lang}
                </button>
              );
            })}
          </div>

          {/* Genres Chips & Result Count */}
          <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-2 shrink-0">
                Genres:
              </span>
              {allGenres.map((gen) => {
                const isSel = selectedGenre === gen;
                return (
                  <button
                    key={gen}
                    onClick={() => setSelectedGenre(gen)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all shrink-0 ${
                      isSel
                        ? "bg-slate-800 text-white shadow-xs"
                        : "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200"
                    }`}
                  >
                    {gen}
                  </button>
                );
              })}
            </div>

            <div className="text-xs text-slate-500 font-semibold">
              Showing <strong className="text-slate-900">{filteredMovies.length}</strong> of {movies.length} movies in{" "}
              <span className="text-rose-600 font-bold">{currentCity}</span>
            </div>
          </div>
        </div>

        {/* 4. Responsive Movie Grid (2 cols mobile -> 4 cols desktop) */}
        {filteredMovies.length === 0 ? (
          <div className="py-16 text-center bg-white rounded-3xl border border-slate-200 p-8 space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 mx-auto flex items-center justify-center">
              <RotateCcw className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-black text-slate-900">No Movies Match Your Filters</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              We couldn't find any titles with the selected category, language, and genre combinations.
            </p>
            <button
              onClick={resetAllFilters}
              className="px-4 py-2 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl transition-all shadow-md active:scale-95"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {filteredMovies.map((movie) => {
              return (
                <div
                  key={movie.id}
                  className="group relative bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                >
                  {/* Poster Wrapper (2:3 Aspect) */}
                  <div
                    onClick={() => onSelectMovie(movie)}
                    className="relative aspect-2/3 w-full bg-slate-900 overflow-hidden cursor-pointer"
                  >
                    <MoviePoster
                      movie={movie}
                      isBanner={false}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Gradient top & bottom overlays for readability */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/50 pointer-events-none" />

                    {/* Top Left: Rating Badge */}
                    <div className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1 px-2 py-1 bg-black/75 backdrop-blur-md rounded-lg text-[11px] font-black text-white border border-white/20 shadow-md">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
                      <span>{movie.rating}</span>
                      <span className="text-slate-400 font-normal text-[10px]">({movie.votes})</span>
                    </div>

                    {/* Top Right: Trending or Age Badge */}
                    <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1">
                      {movie.isTrending ? (
                        <span className="flex items-center gap-1 px-2 py-0.5 bg-rose-600 text-white text-[10px] font-black uppercase rounded-md shadow-md tracking-wider">
                          <Flame className="w-3 h-3 fill-white" />
                          <span>TRENDING</span>
                        </span>
                      ) : (
                        <span className="px-1.5 py-0.5 bg-slate-900/85 text-slate-300 text-[10px] font-bold rounded-md border border-slate-700">
                          {movie.ageRating}
                        </span>
                      )}
                    </div>

                    {/* Hover Reveal: Play Trailer Overlay Button */}
                    <div className="absolute inset-0 z-20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 backdrop-blur-xs">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onWatchTrailer(movie);
                        }}
                        aria-label={`Play Trailer for ${movie.title}`}
                        className="flex items-center gap-2 px-4 py-2 bg-white/90 hover:bg-white text-slate-900 text-xs font-black rounded-xl shadow-2xl transition-transform hover:scale-105 active:scale-95"
                      >
                        <Play className="w-4 h-4 fill-slate-900 text-slate-900" />
                        <span>Watch Trailer</span>
                      </button>
                    </div>

                    {/* Bottom Pinned: Formats & Duration */}
                    <div className="absolute bottom-2.5 left-2.5 right-2.5 z-10 flex items-center justify-between text-[11px] text-white font-bold">
                      <div className="flex flex-wrap gap-1">
                        {(movie.formats || []).slice(0, 2).map((f) => (
                          <span
                            key={f}
                            className="px-1.5 py-0.5 bg-white/20 backdrop-blur-md rounded text-[10px] border border-white/20"
                          >
                            {f}
                          </span>
                        ))}
                      </div>
                      <span className="text-[10px] font-semibold text-slate-300">{movie.duration}</span>
                    </div>
                  </div>

                  {/* Card Body & Footer */}
                  <div className="p-3.5 sm:p-4 space-y-2 flex-1 flex flex-col justify-between">
                    <div className="space-y-1">
                      <h3
                        onClick={() => onSelectMovie(movie)}
                        className="font-black text-slate-900 text-sm sm:text-base leading-snug line-clamp-1 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        {movie.title}
                      </h3>
                      <p className="text-xs text-slate-500 truncate">
                        {(movie.genre || []).join(" • ")}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {(movie.languages || []).join(", ")}
                      </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        onClick={() => onWatchTrailer(movie)}
                        className="text-slate-500 hover:text-rose-600 text-xs font-bold flex items-center gap-1 transition-colors"
                      >
                        <Play className="w-3 h-3" />
                        <span className="hidden sm:inline">Trailer</span>
                      </button>

                      <button
                        id={`book-movie-${movie.id}`}
                        onClick={() => onBookMovie(movie)}
                        className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
                      >
                        <Ticket className="w-3.5 h-3.5" />
                        <span>Book</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 5. Trust Footer Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-6 sm:p-8 text-white border border-slate-700 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-rose-500/20 text-rose-400 text-xs font-bold rounded-full border border-rose-500/30">
              <ShieldCheck className="w-4 h-4 text-rose-500" />
              <span>100% COLLISION-FREE CONCURRENCY</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              Instant Seat Reservation with Zero Overlaps
            </h2>
            <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
              When you select a seat, our in-memory engine locks it instantly across all connected devices for 90 seconds. No double booking, no checkout surprises.
            </p>
          </div>

          <div className="flex items-center gap-6 sm:gap-8 shrink-0">
            <div className="text-center">
              <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-rose-600/20 text-rose-400 mx-auto mb-2 border border-rose-500/30">
                <Clock className="w-6 h-6 text-rose-400" />
              </div>
              <div className="text-lg font-black text-white">90 Seconds</div>
              <div className="text-[11px] text-slate-400">Lock Window</div>
            </div>

            <div className="text-center">
              <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-emerald-600/20 text-emerald-400 mx-auto mb-2 border border-emerald-500/30">
                <QrCode className="w-6 h-6 text-emerald-400" />
              </div>
              <div className="text-lg font-black text-white">Instant QR</div>
              <div className="text-[11px] text-slate-400">Gate Ready Pass</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
