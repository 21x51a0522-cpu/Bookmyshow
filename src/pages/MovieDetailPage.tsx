import React, { useState } from "react";
import { Movie, UserReview } from "../types";
import { MoviePoster } from "../components/MoviePoster";
import {
  Star,
  Play,
  Ticket,
  ChevronLeft,
  ThumbsUp,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Clock,
  Sparkles,
  Quote,
  MessageSquarePlus,
  Send,
} from "lucide-react";

interface MovieDetailPageProps {
  movie: Movie;
  onBack: () => void;
  onBookTickets: (movie: Movie) => void;
  onPlayTrailer: (movie: Movie) => void;
}

export const MovieDetailPage: React.FC<MovieDetailPageProps> = ({
  movie,
  onBack,
  onBookTickets,
  onPlayTrailer,
}) => {
  // Local reviews state (hydrated from movie.reviews, defensively fallback-safe)
  const [reviewsList, setReviewsList] = useState<UserReview[]>(movie.reviews || []);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [authorName, setAuthorName] = useState("");
  const [ratingVal, setRatingVal] = useState(9);
  const [commentText, setCommentText] = useState("");
  const [likedReviews, setLikedReviews] = useState<Record<string, number>>({});

  // Safe defensive array access
  const safeGenres = movie.genre || [];
  const safeLanguages = movie.languages || [];
  const safeFormats = movie.formats || [];
  const safeCast = movie.cast || [];

  const handleLike = (id: string, currentLikes: number = 0) => {
    setLikedReviews((prev) => ({
      ...prev,
      [id]: (prev[id] ?? currentLikes) + 1,
    }));
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    const newRev: UserReview = {
      id: "rev-user-" + Date.now(),
      userName: authorName.trim() || "Verified Moviegoer",
      content: commentText.trim(),
      rating: ratingVal,
      date: "Just now",
      verifiedTicketHolder: true,
      likes: 0,
    };

    setReviewsList([newRev, ...reviewsList]);
    setCommentText("");
    setAuthorName("");
    setShowReviewForm(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      {/* 1. Full-Bleed Backdrop Hero */}
      <section className="relative w-full bg-slate-950 text-white overflow-hidden border-b border-slate-800">
        {/* Blurred backdrop image */}
        <div className="absolute inset-0 z-0 opacity-35 filter blur-[2px] scale-105">
          <MoviePoster
            movie={movie}
            isBanner={true}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent z-10" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/70 to-transparent z-10" />

        {/* Hero Content Container */}
        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12">
          {/* Back button */}
          <button
            id="movie-detail-back-btn"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold backdrop-blur-md border border-white/15 transition-all active:scale-95 mb-6"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Movies</span>
          </button>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-10 items-start">
            {/* Poster Thumbnail */}
            <div className="md:col-span-4 lg:col-span-3">
              <div className="relative aspect-2/3 w-full max-w-[280px] mx-auto md:mx-0 rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border-2 border-white/20 group">
                <MoviePoster movie={movie} isBanner={false} className="w-full h-full object-cover" />
                {movie.trailerId && (
                  <button
                    id="play-trailer-hero-btn"
                    onClick={() => onPlayTrailer(movie)}
                    aria-label="Play Trailer"
                    className="absolute inset-0 bg-black/40 hover:bg-black/55 backdrop-blur-xs flex flex-col items-center justify-center gap-2 text-white transition-colors cursor-pointer"
                  >
                    <div className="w-12 h-12 rounded-full bg-rose-600/90 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                      <Play className="w-6 h-6 fill-white ml-0.5" />
                    </div>
                    <span className="text-xs font-black uppercase tracking-wider">Play Trailer</span>
                  </button>
                )}
              </div>
            </div>

            {/* Movie Info */}
            <div className="md:col-span-8 lg:col-span-9 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 bg-rose-600 text-white text-[11px] font-black uppercase rounded-md shadow-xs">
                  {movie.status === "now_showing" ? "NOW SHOWING" : movie.status.toUpperCase()}
                </span>
                <span className="px-2 py-0.5 bg-slate-800 text-amber-300 text-xs font-bold rounded-md border border-amber-500/30 flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>{movie.rating}</span>
                  <span className="text-slate-400 font-normal">({movie.votes} votes)</span>
                </span>
                <span className="px-2 py-0.5 bg-emerald-950/80 text-emerald-300 text-xs font-bold rounded-md border border-emerald-700/50 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  <span>94% Recommended</span>
                </span>
                <span className="px-2 py-0.5 bg-white/10 text-slate-200 text-xs font-bold rounded-md border border-white/20">
                  {movie.ageRating}
                </span>
              </div>

              <div>
                <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white">
                  {movie.title}
                </h1>
                {movie.tagline && (
                  <p className="text-sm sm:text-base text-rose-300 font-semibold italic mt-1">
                    "{movie.tagline}"
                  </p>
                )}
              </div>

              {/* Specs Chips */}
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300 pt-1">
                <span className="flex items-center gap-1 px-2.5 py-1 bg-white/10 rounded-lg border border-white/10">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{movie.duration}</span>
                </span>
                <span className="flex items-center gap-1 px-2.5 py-1 bg-white/10 rounded-lg border border-white/10">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>{movie.releaseDate}</span>
                </span>
                <span className="px-2.5 py-1 bg-white/10 rounded-lg border border-white/10 font-semibold">
                  {safeGenres.join(", ")}
                </span>
                <span className="px-2.5 py-1 bg-white/10 rounded-lg border border-white/10 text-slate-300">
                  Director: <strong className="text-white">{movie.director}</strong>
                </span>
              </div>

              {/* Formats & Languages Available */}
              <div className="p-3.5 bg-white/5 rounded-2xl border border-white/10 max-w-xl space-y-2">
                <div className="text-xs text-slate-300">
                  <strong className="text-white">Formats: </strong>
                  {safeFormats.join(" • ")}
                </div>
                <div className="text-xs text-slate-300">
                  <strong className="text-white">Audio Languages: </strong>
                  {safeLanguages.join(", ")}
                </div>
              </div>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-3">
                <button
                  id="book-tickets-cta-btn"
                  onClick={() => onBookTickets(movie)}
                  className="px-8 py-3.5 bg-rose-600 hover:bg-rose-700 text-white font-black text-sm sm:text-base rounded-xl shadow-xl shadow-rose-600/30 transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
                >
                  <Ticket className="w-5 h-5" />
                  <span>Book Tickets</span>
                </button>

                {movie.trailerId && (
                  <button
                    id="play-trailer-btn"
                    onClick={() => onPlayTrailer(movie)}
                    className="px-6 py-3.5 bg-white/15 hover:bg-white/25 text-white font-bold text-sm rounded-xl backdrop-blur-md border border-white/20 transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    <span>Watch Trailer</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Body Details Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-8">
        {/* Critic Consensus Card */}
        {movie.criticConsensus && (
          <div className="p-5 sm:p-6 bg-gradient-to-r from-amber-50 to-orange-50 rounded-3xl border border-amber-200/80 shadow-xs flex items-start gap-4">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-md">
              <Quote className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-amber-800">
                Critic &amp; Audience Consensus
              </h3>
              <p className="text-sm sm:text-base text-amber-950 font-semibold leading-relaxed mt-1">
                "{movie.criticConsensus}"
              </p>
            </div>
          </div>
        )}

        {/* About the Movie */}
        <div className="p-6 sm:p-8 bg-white rounded-3xl border border-slate-200 shadow-xs space-y-6">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900">About the Movie</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-2 max-w-4xl">
              {movie.synopsis}
            </p>
          </div>

          {/* 4-Column Spec Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-slate-100">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/60">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Languages</span>
              <span className="text-xs font-bold text-slate-800 mt-0.5 block truncate">
                {safeLanguages.join(", ")}
              </span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/60">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Available Formats</span>
              <span className="text-xs font-bold text-slate-800 mt-0.5 block truncate">
                {safeFormats.join(", ")}
              </span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/60">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Theatrical Release</span>
              <span className="text-xs font-bold text-slate-800 mt-0.5 block truncate">
                {movie.releaseDate}
              </span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/60">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">CBFC Certification</span>
              <span className="text-xs font-bold text-slate-800 mt-0.5 block truncate">
                {movie.ageRating} Rated
              </span>
            </div>
          </div>
        </div>

        {/* Cast & Crew Section */}
        <div className="p-6 sm:p-8 bg-white rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-black text-slate-900">Cast &amp; Crew</h2>
            <span className="text-xs text-slate-500 font-semibold">
              Directed by <strong className="text-slate-800">{movie.director}</strong>
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 pt-2">
            {safeCast.map((c, i) => {
              const initials = c.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();
              return (
                <div
                  key={i}
                  className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-200/80 hover:border-slate-300 transition-colors"
                >
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-slate-800 to-slate-700 text-white font-black text-sm flex items-center justify-center shrink-0 shadow-xs">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-slate-900 text-xs sm:text-sm truncate">{c.name}</h4>
                    <p className="text-[11px] text-slate-500 truncate">{c.role || c.character || "Actor"}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* User Reviews & Ratings Section (Strictly defensive fallback rendering) */}
        <div className="p-6 sm:p-8 bg-white rounded-3xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 font-black text-xl border border-rose-200">
                <Star className="w-6 h-6 fill-rose-600 text-rose-600" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900">User Reviews &amp; Ratings</h2>
                <p className="text-xs text-slate-500">
                  {movie.rating} overall rating from verified moviegoers
                </p>
              </div>
            </div>

            <button
              id="write-review-toggle-btn"
              onClick={() => setShowReviewForm(!showReviewForm)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl transition-all shadow-xs active:scale-95 shrink-0"
            >
              <MessageSquarePlus className="w-4 h-4" />
              <span>{showReviewForm ? "Cancel Review" : "Write a Review"}</span>
            </button>
          </div>

          {/* Toggleable Write Review Form */}
          {showReviewForm && (
            <form onSubmit={handleAddReview} className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
              <h3 className="font-bold text-slate-800 text-sm">Post Your Movie Review</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Your Name</label>
                  <input
                    type="text"
                    required
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="e.g. Anjali Gupta"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-1 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Rating: <span className="text-rose-600 font-black">{ratingVal}/10</span>
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    step="0.5"
                    value={ratingVal}
                    onChange={(e) => setRatingVal(parseFloat(e.target.value))}
                    className="w-full accent-rose-600 cursor-pointer"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Review Comments</label>
                <textarea
                  required
                  rows={3}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Share your thoughts on the acting, visuals, audio and story..."
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-1 focus:ring-rose-500"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-95 flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit Verified Review</span>
              </button>
            </form>
          )}

          {/* 2-Column Reviews Grid (Defensively rendering varied fields) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviewsList.length === 0 ? (
              <div className="col-span-2 py-8 text-center text-xs text-slate-500 bg-slate-50 rounded-2xl border border-slate-200">
                Be the first to write a verified review for this movie!
              </div>
            ) : (
              reviewsList.map((rev, idx) => {
                // Section 2.3 Required Fallback Chain
                const displayName = rev.userName || rev.author || "Moviegoer";
                const reviewText = rev.comment || rev.content || "";
                const isVerified = Boolean(rev.verifiedTicketHolder ?? rev.verifiedBuyer ?? true);
                const score = rev.rating ?? 9.0;
                const dateStr = rev.date || "Recent";
                const reviewId = rev.id || `rev-${idx}`;
                const currentLikes = likedReviews[reviewId] ?? (rev.likes || 0);

                const avatarInitial = displayName.charAt(0).toUpperCase() || "M";

                return (
                  <div
                    key={reviewId}
                    className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col justify-between space-y-3"
                  >
                    <div>
                      {/* Reviewer Header */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl bg-slate-800 text-white font-bold text-xs flex items-center justify-center">
                            {avatarInitial}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h4 className="font-bold text-slate-900 text-xs sm:text-sm">{displayName}</h4>
                              {isVerified && (
                                <span className="flex items-center gap-0.5 text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded-md">
                                  <ShieldCheck className="w-3 h-3 text-emerald-600" />
                                  <span>Verified</span>
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-slate-400">{dateStr}</span>
                          </div>
                        </div>

                        {/* Star Rating */}
                        <div className="flex items-center gap-1 px-2 py-0.5 bg-amber-100 text-amber-900 font-bold text-xs rounded-lg">
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                          <span>{score}/10</span>
                        </div>
                      </div>

                      {/* Review Content */}
                      <p className="text-xs text-slate-600 leading-relaxed mt-2.5">
                        {reviewText}
                      </p>
                    </div>

                    {/* Like button */}
                    <div className="pt-2 border-t border-slate-200/60 flex items-center justify-end">
                      <button
                        onClick={() => handleLike(reviewId, rev.likes)}
                        className="flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-rose-600 transition-colors"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>{currentLikes} helpful</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
