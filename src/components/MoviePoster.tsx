import React, { useState, useEffect } from "react";
import { Movie } from "../types";
import { FallbackPosterSvg } from "./FallbackPosterSvg";

interface MoviePosterProps {
  movie: Partial<Movie> & { title: string; id?: string; posterUrl?: string; bannerUrl?: string; accentColor?: string; genre?: string[] };
  isBanner?: boolean;
  className?: string;
  alt?: string;
}

export const MoviePoster: React.FC<MoviePosterProps> = ({
  movie,
  isBanner = false,
  className = "",
  alt,
}) => {
  const [imageError, setImageError] = useState(false);
  const targetUrl = isBanner ? (movie.bannerUrl || movie.posterUrl) : movie.posterUrl;

  // Reset error state whenever movie or targetUrl changes
  useEffect(() => {
    setImageError(false);
  }, [movie.id, targetUrl]);

  if (!targetUrl || imageError) {
    return <FallbackPosterSvg movie={movie} isBanner={isBanner} className={className} />;
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <img
        src={targetUrl}
        alt={alt || movie.title}
        loading="eager"
        referrerPolicy="no-referrer"
        onError={() => setImageError(true)}
        className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
      />
    </div>
  );
};
