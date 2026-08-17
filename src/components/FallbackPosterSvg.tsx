import React from "react";
import { Movie } from "../types";

interface FallbackPosterSvgProps {
  movie: Partial<Movie> & { title: string; accentColor?: string; id?: string; genre?: string[] };
  className?: string;
  isBanner?: boolean;
}

// Procedural hash helper for distinct hues
function stringToColorPair(str: string, baseAccent?: string): [string, string, string] {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue1 = Math.abs(hash % 360);
  const hue2 = (hue1 + 45) % 360;
  const col1 = baseAccent || `hsl(${hue1}, 75%, 32%)`;
  const col2 = `hsl(${hue2}, 85%, 16%)`;
  const col3 = `hsl(${(hue1 + 180) % 360}, 90%, 55%)`;
  return [col1, col2, col3];
}

export const FallbackPosterSvg: React.FC<FallbackPosterSvgProps> = ({ movie, className = "", isBanner = false }) => {
  const title = movie.title || "Movie Presentation";
  const [c1, c2, c3] = stringToColorPair(title, movie.accentColor);
  const id = movie.id || "";

  // Dedicated hand-crafted SVG key art for major iconic titles
  if (id.includes("deadpool") || id.includes("wolverine")) {
    return (
      <svg
        viewBox={isBanner ? "0 0 1280 720" : "0 0 400 600"}
        className={`w-full h-full object-cover select-none ${className}`}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`grad-dp-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#991B1B" />
            <stop offset="50%" stopColor="#1E1B4B" />
            <stop offset="100%" stopColor="#EAB308" />
          </linearGradient>
          <filter id={`glow-dp-${id}`}>
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grad-dp-${id})`} />
        {/* Deadpool & Wolverine split mask icons */}
        <circle cx={isBanner ? "640" : "200"} cy={isBanner ? "300" : "240"} r="90" fill="#E11D48" stroke="#000" strokeWidth="12" />
        <line x1={isBanner ? "640" : "200"} y1={isBanner ? "210" : "150"} x2={isBanner ? "640" : "200"} y2={isBanner ? "390" : "330"} stroke="#000" strokeWidth="8" />
        {/* Left eye: Deadpool */}
        <ellipse cx={isBanner ? "600" : "160"} cy={isBanner ? "300" : "240"} rx="24" ry="32" fill="#000" />
        <ellipse cx={isBanner ? "600" : "160"} cy={isBanner ? "300" : "240"} rx="10" ry="18" fill="#FFF" />
        {/* Right claws: Wolverine */}
        <path d={isBanner ? "M 670,220 L 710,360 M 685,215 L 725,365 M 700,225 L 740,370" : "M 230,160 L 270,300 M 245,155 L 285,305 M 260,165 L 300,310"} stroke="#EAB308" strokeWidth="6" strokeLinecap="round" />
        {/* Title Art */}
        <rect x="20" y={isBanner ? "520" : "420"} width={isBanner ? "1240" : "360"} height="140" fill="rgba(0,0,0,0.6)" rx="12" />
        <text
          x="50%"
          y={isBanner ? "580" : "470"}
          textAnchor="middle"
          fill="#FFF"
          fontSize={isBanner ? "48" : "26"}
          fontWeight="900"
          fontFamily="system-ui, -apple-system, sans-serif"
          letterSpacing="2"
          filter={`url(#glow-dp-${id})`}
        >
          DEADPOOL &amp; WOLVERINE
        </text>
        <text
          x="50%"
          y={isBanner ? "630" : "510"}
          textAnchor="middle"
          fill="#FDE047"
          fontSize={isBanner ? "22" : "13"}
          fontWeight="700"
          letterSpacing="4"
        >
          MARVEL STUDIOS CINEMATIC EVENT
        </text>
      </svg>
    );
  }

  if (id.includes("kalki")) {
    return (
      <svg
        viewBox={isBanner ? "0 0 1280 720" : "0 0 400 600"}
        className={`w-full h-full object-cover select-none ${className}`}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`grad-kalki-${id}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0B132B" />
            <stop offset="60%" stopColor="#1C2541" />
            <stop offset="100%" stopColor="#E09F3E" />
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grad-kalki-${id})`} />
        {/* Futuristic Wheel / Trishul symbol */}
        <circle cx={isBanner ? "640" : "200"} cy={isBanner ? "300" : "230"} r="95" fill="none" stroke="#E09F3E" strokeWidth="6" strokeDasharray="12 8" />
        <circle cx={isBanner ? "640" : "200"} cy={isBanner ? "300" : "230"} r="65" fill="none" stroke="#FFF" strokeWidth="2" opacity="0.6" />
        <path d={isBanner ? "M 640,160 L 640,440 M 580,220 L 700,380 M 700,220 L 580,380" : "M 200,90 L 200,370 M 140,150 L 260,310 M 260,150 L 140,310"} stroke="#E09F3E" strokeWidth="4" />
        <text
          x="50%"
          y={isBanner ? "570" : "460"}
          textAnchor="middle"
          fill="#FFF"
          fontSize={isBanner ? "52" : "30"}
          fontWeight="900"
          fontFamily="system-ui, sans-serif"
          letterSpacing="4"
        >
          KALKI 2898 AD
        </text>
        <text
          x="50%"
          y={isBanner ? "620" : "505"}
          textAnchor="middle"
          fill="#E09F3E"
          fontSize={isBanner ? "20" : "12"}
          fontWeight="700"
          letterSpacing="5"
        >
          THE FUTURE HAS ARRIVED
        </text>
      </svg>
    );
  }

  if (id.includes("dune")) {
    return (
      <svg
        viewBox={isBanner ? "0 0 1280 720" : "0 0 400 600"}
        className={`w-full h-full object-cover select-none ${className}`}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`grad-dune-${id}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1E0B05" />
            <stop offset="50%" stopColor="#7C2D12" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grad-dune-${id})`} />
        {/* Sand dunes curves and sun */}
        <circle cx={isBanner ? "640" : "200"} cy={isBanner ? "240" : "190"} r="70" fill="#FDBA74" opacity="0.9" />
        <path d={isBanner ? "M 0,480 Q 320,380 640,460 T 1280,420 L 1280,720 L 0,720 Z" : "M 0,360 Q 100,280 200,340 T 400,320 L 400,600 L 0,600 Z"} fill="#431407" />
        <path d={isBanner ? "M 0,550 Q 400,460 800,530 T 1280,490 L 1280,720 L 0,720 Z" : "M 0,420 Q 120,340 240,410 T 400,380 L 400,600 L 0,600 Z"} fill="#1C0A04" />
        <text
          x="50%"
          y={isBanner ? "590" : "480"}
          textAnchor="middle"
          fill="#FED7AA"
          fontSize={isBanner ? "54" : "32"}
          fontWeight="900"
          fontFamily="system-ui, sans-serif"
          letterSpacing="6"
        >
          DUNE: PART TWO
        </text>
        <text
          x="50%"
          y={isBanner ? "640" : "525"}
          textAnchor="middle"
          fill="#FFF"
          fontSize={isBanner ? "20" : "12"}
          fontWeight="600"
          letterSpacing="4"
        >
          LONG LIVE THE FIGHTERS
        </text>
      </svg>
    );
  }

  if (id.includes("oppenheimer")) {
    return (
      <svg
        viewBox={isBanner ? "0 0 1280 720" : "0 0 400 600"}
        className={`w-full h-full object-cover select-none ${className}`}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id={`rad-opp-${id}`} cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="35%" stopColor="#EA580C" />
            <stop offset="70%" stopColor="#7C2D12" />
            <stop offset="100%" stopColor="#0F172A" />
          </radialGradient>
        </defs>
        <rect width="100%" height="100%" fill={`url(#rad-opp-${id})`} />
        {/* Atomic ring blast */}
        <circle cx={isBanner ? "640" : "200"} cy={isBanner ? "280" : "220"} r="110" fill="none" stroke="#FEF08A" strokeWidth="4" opacity="0.8" />
        <circle cx={isBanner ? "640" : "200"} cy={isBanner ? "280" : "220"} r="140" fill="none" stroke="#F97316" strokeWidth="2" strokeDasharray="8 6" opacity="0.7" />
        <text
          x="50%"
          y={isBanner ? "570" : "470"}
          textAnchor="middle"
          fill="#FFF"
          fontSize={isBanner ? "52" : "28"}
          fontWeight="900"
          fontFamily="system-ui, sans-serif"
          letterSpacing="5"
        >
          OPPENHEIMER
        </text>
        <text
          x="50%"
          y={isBanner ? "620" : "515"}
          textAnchor="middle"
          fill="#FDE047"
          fontSize={isBanner ? "20" : "12"}
          fontWeight="700"
          letterSpacing="4"
        >
          A FILM BY CHRISTOPHER NOLAN
        </text>
      </svg>
    );
  }

  // Procedural SVG key art generator for all other titles
  return (
    <svg
      viewBox={isBanner ? "0 0 1280 720" : "0 0 400 600"}
      className={`w-full h-full object-cover select-none ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={`grad-proc-${id || title.replace(/\s+/g, "")}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={c1} />
          <stop offset="60%" stopColor={c2} />
          <stop offset="100%" stopColor="#090D16" />
        </linearGradient>
        <filter id={`proc-shadow-${id}`}>
          <feDropShadow dx="0" dy="4" stdDeviation="6" floodOpacity="0.8" />
        </filter>
      </defs>
      <rect width="100%" height="100%" fill={`url(#grad-proc-${id || title.replace(/\s+/g, "")})`} />

      {/* Stylized cinematic vector motif */}
      <g opacity="0.25" stroke="#FFF" strokeWidth="1.5">
        <circle cx={isBanner ? "640" : "200"} cy={isBanner ? "280" : "220"} r="130" fill="none" />
        <circle cx={isBanner ? "640" : "200"} cy={isBanner ? "280" : "220"} r="85" fill="none" strokeDasharray="6 6" />
        <line x1="0" y1={isBanner ? "280" : "220"} x2={isBanner ? "1280" : "400"} y2={isBanner ? "280" : "220"} />
        <line x1={isBanner ? "640" : "200"} y1="0" x2={isBanner ? "640" : "200"} y2={isBanner ? "720" : "600"} />
      </g>

      {/* Decorative film icon */}
      <g transform={`translate(${isBanner ? 600 : 160}, ${isBanner ? 220 : 170})`} fill={c3} opacity="0.9">
        <rect x="0" y="0" width="80" height="70" rx="8" fill="rgba(255,255,255,0.15)" stroke="#FFF" strokeWidth="3" />
        <polygon points="32,20 54,35 32,50" fill="#FFF" />
      </g>

      {/* Dark overlay backdrop for text */}
      <rect
        x="16"
        y={isBanner ? "480" : "390"}
        width={isBanner ? "1248" : "368"}
        height={isBanner ? "200" : "180"}
        fill="rgba(10, 15, 29, 0.85)"
        rx="16"
      />

      {/* Movie Title in Bold Stroked SVG Text */}
      <text
        x="50%"
        y={isBanner ? "560" : "460"}
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize={isBanner ? "44" : title.length > 20 ? "20" : "24"}
        fontWeight="900"
        fontFamily="system-ui, -apple-system, sans-serif"
        letterSpacing="1.5"
        filter={`url(#proc-shadow-${id})`}
      >
        {title.toUpperCase()}
      </text>

      {/* Subtitle / Genre badge */}
      <text
        x="50%"
        y={isBanner ? "615" : "510"}
        textAnchor="middle"
        fill={c3}
        fontSize={isBanner ? "20" : "12"}
        fontWeight="700"
        letterSpacing="3"
      >
        {((movie.genre && movie.genre.join(" • ")) || "CINEMA PRESENTATION").toUpperCase()}
      </text>
    </svg>
  );
};
