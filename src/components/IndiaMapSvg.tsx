"use client";

import { NETWORK_CORRIDORS, type NetworkCorridor } from "@/config/company";

interface IndiaMapSvgProps {
  variant?: "hero" | "network";
  activeCorridorId?: string;
  onSelectCorridor?: (corridor: NetworkCorridor) => void;
}

/**
 * Clean stylized India map silhouette and freight corridor arcs.
 * Uses only the approved CARTEX palette (#0F2942, #FFFFFF, #F4F6F8, #C87D28).
 */
export function IndiaMapSvg({
  variant = "network",
  activeCorridorId,
  onSelectCorridor,
}: IndiaMapSvgProps) {
  const isHero = variant === "hero";

  // Simplified geographic outline of India inside viewBox="0 0 100 110"
  const indiaOutlinePath =
    "M 38 6 L 45 7 L 51 12 L 49 18 L 54 22 L 56 28 L 62 32 L 71 34 L 77 32 L 84 30 L 89 35 L 87 42 L 82 46 L 78 43 L 75 49 L 71 54 L 66 58 L 62 64 L 55 71 L 51 77 L 48 85 L 45 94 L 41 102 L 37 97 L 34 88 L 30 78 L 28 69 L 25 60 L 20 53 L 15 47 L 20 42 L 24 38 L 27 32 L 30 25 L 32 16 L 35 10 Z";

  // Route arcs linking Central hub with North, West, East, South and West-North-South trunk lines
  const routeArcs = [
    { id: "north-central", d: "M 42 28 Q 45 40 46 52", zones: ["north", "central"] },
    { id: "west-central", d: "M 27 57 Q 36 53 46 52", zones: ["west", "central"] },
    { id: "east-central", d: "M 46 52 Q 58 48 70 48", zones: ["central", "east"] },
    { id: "south-central", d: "M 46 52 Q 46 67 44 82", zones: ["central", "south"] },
    { id: "west-south", d: "M 27 57 Q 33 72 44 82", zones: ["west", "south"] },
    { id: "north-east", d: "M 42 28 Q 58 35 70 48", zones: ["north", "east"] },
    { id: "west-north", d: "M 27 57 Q 30 40 42 28", zones: ["west", "north"] },
  ];

  return (
    <svg
      viewBox="0 0 100 110"
      className="h-full w-full select-none"
      role={isHero ? undefined : "img"}
      aria-hidden={isHero ? "true" : undefined}
      aria-label={
        isHero
          ? undefined
          : "Stylized map of India showing CARTEX regional logistics corridors and transit links"
      }
    >
      <defs>
        <pattern
          id={`india-dots-${variant}`}
          width="3.2"
          height="3.2"
          patternUnits="userSpaceOnUse"
        >
          <circle
            cx="1.4"
            cy="1.4"
            r="0.58"
            fill={isHero ? "rgba(255, 255, 255, 0.28)" : "rgba(15, 41, 66, 0.2)"}
          />
        </pattern>
      </defs>

      {/* India Silhouette Base + Dot Matrix */}
      <path
        d={indiaOutlinePath}
        fill={isHero ? "rgba(255, 255, 255, 0.05)" : "#F4F6F8"}
        stroke={isHero ? "rgba(255, 255, 255, 0.24)" : "rgba(15, 41, 66, 0.22)"}
        strokeWidth={isHero ? "0.45" : "0.65"}
        strokeLinejoin="round"
      />
      <path d={indiaOutlinePath} fill={`url(#india-dots-${variant})`} />

      {/* Freight Corridor Route Lines */}
      {routeArcs.map((arc) => {
        const isHighlighted =
          !activeCorridorId || arc.zones.includes(activeCorridorId);
        return (
          <path
            key={arc.id}
            d={arc.d}
            fill="none"
            stroke={
              isHero
                ? "rgba(200, 125, 40, 0.72)"
                : isHighlighted
                  ? "#C87D28"
                  : "rgba(15, 41, 66, 0.22)"
            }
            strokeWidth={isHero ? "0.55" : isHighlighted ? "0.8" : "0.45"}
            strokeLinecap="round"
            className={isHighlighted ? "route-flow-line" : ""}
          />
        );
      })}

      {/* Regional Corridor Markers */}
      {NETWORK_CORRIDORS.map((corridor) => {
        const isActive = activeCorridorId === corridor.id;
        return (
          <g
            key={corridor.id}
            className={onSelectCorridor ? "cursor-pointer" : ""}
            onClick={onSelectCorridor ? () => onSelectCorridor(corridor) : undefined}
          >
            {(isHero || isActive) && (
              <circle
                cx={corridor.x}
                cy={corridor.y}
                r={isHero ? 2.4 : 3.2}
                fill="#C87D28"
                className="hub-ping-ring"
              />
            )}
            <circle
              cx={corridor.x}
              cy={corridor.y}
              r={isHero ? 1.45 : isActive ? 2.2 : 1.7}
              fill={isActive || isHero ? "#C87D28" : "#0F2942"}
              stroke="#FFFFFF"
              strokeWidth="0.6"
            />
            {!isHero && (
              <text
                x={corridor.x}
                y={corridor.y - 3.6}
                textAnchor="middle"
                fontSize="3.1"
                fontWeight="700"
                fill="#0F2942"
              >
                {corridor.zone.replace(" Zone Corridor", "")}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
